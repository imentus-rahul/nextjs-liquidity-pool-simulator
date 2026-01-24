import Decimal from 'decimal.js'

import {
  DEFAULT_SWAP_FEE,
  INTERNAL_PRECISION,
  PoolMathResult,
  PoolState,
  RemoveLiquidityResult,
  SwapResult,
} from './types'

/**
 * Configure Decimal.js for high-precision calculations.
 * 
 * We use 36 decimal places internally to avoid rounding errors during
 * intermediate calculations. Final display values are formatted to 18 decimals
 * to match Ethereum's standard token precision (wei = 10^-18 ETH).
 * 
 * ROUND_DOWN is used to match typical on-chain behavior where amounts
 * are truncated rather than rounded up (conservative approach).
 */
Decimal.set({
  precision: INTERNAL_PRECISION,
  rounding: Decimal.ROUND_DOWN,
})

/**
 * Creates a new PoolState object from reserve values.
 * 
 * Calculates derived values:
 * - k = reserveA * reserveB (constant product invariant)
 * - price = reserveB / reserveA (spot price of A in terms of B)
 * 
 * @param reserveA - Amount of Token A in the pool
 * @param reserveB - Amount of Token B in the pool
 * @param totalLP - Total LP tokens in circulation
 * @returns Complete pool state with all derived values
 */
export function createPoolState(
  reserveA: Decimal,
  reserveB: Decimal,
  totalLP: Decimal
): PoolState {
  /**
   * k = x * y (constant product)
   * This is the fundamental invariant of Uniswap V2.
   * After any swap, k must remain constant (or increase slightly due to fees).
   */
  const k = reserveA.mul(reserveB)
  
  /**
   * Spot price of Token A in terms of Token B.
   * price(A in B) = reserveB / reserveA
   * 
   * Example: If reserveA = 100 ETH and reserveB = 200,000 USDC
   * Then price = 200,000 / 100 = 2,000 USDC per ETH
   * 
   * Note: This is the marginal/spot price. Actual execution price
   * for large trades will differ due to slippage.
   */
  const price = reserveA.isZero() ? new Decimal(0) : reserveB.div(reserveA)
  
  return { reserveA, reserveB, k, price, totalLP }
}

/**
 * Initializes a new liquidity pool with the first deposit.
 * 
 * The initial LP token amount is calculated as the geometric mean of the
 * two deposit amounts: LP = sqrt(amountA * amountB)
 * 
 * This formula ensures that:
 * 1. LP tokens represent proportional ownership of both assets
 * 2. The initial price is set by the ratio of the deposits
 * 3. There's no "optimal" ratio - the depositor sets the initial price
 * 
 * In real Uniswap V2, a small amount (MINIMUM_LIQUIDITY = 1000 wei) is
 * permanently locked to prevent division by zero attacks. We skip this
 * for simplicity in the simulator.
 * 
 * @param amountA - Amount of Token A to deposit
 * @param amountB - Amount of Token B to deposit
 * @returns Pool state and LP tokens minted
 */
export function initializePool(
  amountA: string,
  amountB: string
): PoolMathResult {
  const decAmountA = new Decimal(amountA)
  const decAmountB = new Decimal(amountB)
  
  /**
   * LP = sqrt(amountA * amountB)
   * 
   * Using geometric mean ensures that:
   * - LP = sqrt(100 * 400) = sqrt(40000) = 200
   * - This is "fair" regardless of the price ratio chosen
   * 
   * The geometric mean is invariant to the choice of numeraire:
   * sqrt(A * B) = sqrt(B * A), making it a neutral measure.
   */
  const lpMinted = decAmountA.mul(decAmountB).sqrt()
  
  const newState = createPoolState(decAmountA, decAmountB, lpMinted)
  
  return {
    newState,
    lpDelta: lpMinted,
    details: `Initialized pool with ${amountA} A + ${amountB} B, minted ${lpMinted.toFixed()} LP`,
  }
}

/**
 * Adds liquidity to an existing pool.
 * 
 * In Uniswap V2, liquidity must be added in the current ratio of the pool.
 * If you provide tokens in a different ratio, the excess is not used
 * (or in real implementation, could be swapped).
 * 
 * LP tokens minted = min(
 *   amountA * totalLP / reserveA,
 *   amountB * totalLP / reserveB
 * )
 * 
 * This formula ensures:
 * 1. New LPs receive tokens proportional to their contribution
 * 2. Existing LPs aren't diluted unfairly
 * 3. Adding liquidity doesn't change the price
 * 
 * @param state - Current pool state
 * @param amountA - Amount of Token A to add
 * @param amountB - Amount of Token B to add
 * @returns New pool state and LP tokens minted
 */
export function addLiquidity(
  state: PoolState,
  amountA: string,
  amountB: string
): PoolMathResult {
  const decAmountA = new Decimal(amountA)
  const decAmountB = new Decimal(amountB)
  
  /**
   * Calculate LP tokens based on each token's contribution.
   * 
   * lpFromA = (amountA / reserveA) * totalLP
   *         = proportional share based on Token A contribution
   * 
   * lpFromB = (amountB / reserveB) * totalLP
   *         = proportional share based on Token B contribution
   * 
   * We take the minimum to ensure the depositor can't get more LP
   * than their proportional contribution warrants.
   */
  const lpFromA = decAmountA.mul(state.totalLP).div(state.reserveA)
  const lpFromB = decAmountB.mul(state.totalLP).div(state.reserveB)
  
  /**
   * Take the minimum of the two calculated LP amounts.
   * 
   * Example: Pool has 100 A, 200 B, 141.42 LP total
   * User adds 10 A, 15 B
   * lpFromA = 10 * 141.42 / 100 = 14.142 LP
   * lpFromB = 15 * 141.42 / 200 = 10.607 LP
   * lpMinted = min(14.142, 10.607) = 10.607 LP
   * 
   * The "excess" A (about 2.5 A worth) is still deposited but
   * doesn't earn additional LP tokens. In practice, users should
   * deposit in the exact pool ratio to maximize efficiency.
   */
  const lpMinted = Decimal.min(lpFromA, lpFromB)
  
  const newReserveA = state.reserveA.add(decAmountA)
  const newReserveB = state.reserveB.add(decAmountB)
  const newTotalLP = state.totalLP.add(lpMinted)
  
  const newState = createPoolState(newReserveA, newReserveB, newTotalLP)
  
  return {
    newState,
    lpDelta: lpMinted,
    details: `Added ${amountA} A + ${amountB} B, minted ${lpMinted.toFixed()} LP`,
  }
}

/**
 * Removes liquidity from the pool by burning LP tokens.
 * 
 * The withdrawer receives a proportional share of both assets:
 * outA = burnLP * reserveA / totalLP
 * outB = burnLP * reserveB / totalLP
 * 
 * This ensures:
 * 1. LP token holders receive their fair share of both assets
 * 2. The price doesn't change (ratio remains the same)
 * 3. Remaining LPs aren't affected (their proportional ownership increases)
 * 
 * @param state - Current pool state
 * @param lpTokensToBurn - Amount of LP tokens to burn
 * @returns New pool state and amounts withdrawn
 */
export function removeLiquidity(
  state: PoolState,
  lpTokensToBurn: string
): RemoveLiquidityResult {
  const burnLP = new Decimal(lpTokensToBurn)
  
  /**
   * Calculate proportional share of each asset.
   * 
   * ownership% = burnLP / totalLP
   * outA = ownership% * reserveA = burnLP * reserveA / totalLP
   * outB = ownership% * reserveB = burnLP * reserveB / totalLP
   * 
   * Example: Pool has 100 A, 200 B, 141.42 LP total
   * User burns 14.142 LP (10% of total)
   * outA = 14.142 * 100 / 141.42 = 10 A (10% of reserves)
   * outB = 14.142 * 200 / 141.42 = 20 B (10% of reserves)
   */
  const outA = burnLP.mul(state.reserveA).div(state.totalLP)
  const outB = burnLP.mul(state.reserveB).div(state.totalLP)
  
  const newReserveA = state.reserveA.sub(outA)
  const newReserveB = state.reserveB.sub(outB)
  const newTotalLP = state.totalLP.sub(burnLP)
  
  const newState = createPoolState(newReserveA, newReserveB, newTotalLP)
  
  return {
    newState,
    lpDelta: burnLP.neg(),
    outA,
    outB,
    details: `Burned ${lpTokensToBurn} LP, received ${outA.toFixed()} A + ${outB.toFixed()} B`,
  }
}

/**
 * Executes a swap of Token A for Token B with fee.
 * 
 * Uniswap V2 uses the constant product formula with a 0.30% fee:
 * 
 * 1. Apply fee to input: inWithFee = amountIn * (1 - fee)
 * 2. Calculate output using x * y = k:
 *    amountOut = (inWithFee * reserveOut) / (reserveIn + inWithFee)
 * 
 * The fee remains in the pool, increasing k over time and benefiting LPs.
 * 
 * @param state - Current pool state
 * @param amountIn - Amount of Token A to swap in
 * @param fee - Swap fee as decimal (default 0.003 = 0.30%)
 * @returns New pool state and amount of Token B received
 */
export function swapAForB(
  state: PoolState,
  amountIn: string,
  fee: string = DEFAULT_SWAP_FEE
): SwapResult {
  const decAmountIn = new Decimal(amountIn)
  const decFee = new Decimal(fee)
  
  /**
   * Step 1: Apply the swap fee to the input amount.
   * 
   * inWithFee = amountIn * (1 - fee)
   * 
   * For a 0.30% fee: inWithFee = amountIn * 0.997
   * The 0.30% "missing" stays in the pool as the fee.
   */
  const feeMultiplier = new Decimal(1).sub(decFee)
  const inWithFee = decAmountIn.mul(feeMultiplier)
  
  /**
   * Step 2: Calculate output amount using constant product.
   * 
   * From x * y = k, after adding dx to x:
   * (x + dx) * (y - dy) = k
   * y - dy = k / (x + dx)
   * dy = y - k / (x + dx)
   * 
   * Simplifying (and using inWithFee for dx):
   * amountOut = (inWithFee * reserveOut) / (reserveIn + inWithFee)
   * 
   * This is the standard AMM formula that ensures k is preserved
   * (actually k increases slightly due to fees).
   */
  const numerator = inWithFee.mul(state.reserveB)
  const denominator = state.reserveA.add(inWithFee)
  const amountOut = numerator.div(denominator)
  
  /**
   * Update reserves:
   * - reserveA increases by the FULL input (fee included in reserves)
   * - reserveB decreases by the output amount
   */
  const newReserveA = state.reserveA.add(decAmountIn)
  const newReserveB = state.reserveB.sub(amountOut)
  
  const newState = createPoolState(newReserveA, newReserveB, state.totalLP)
  
  return {
    newState,
    lpDelta: new Decimal(0),
    amountOut,
    details: `Swapped ${amountIn} A → ${amountOut.toFixed()} B (fee: ${decFee.mul(100).toFixed(2)}%)`,
  }
}

/**
 * Executes a swap of Token B for Token A with fee.
 * 
 * Symmetric to swapAForB, but swapping in the opposite direction.
 * 
 * @param state - Current pool state
 * @param amountIn - Amount of Token B to swap in
 * @param fee - Swap fee as decimal (default 0.003 = 0.30%)
 * @returns New pool state and amount of Token A received
 */
export function swapBForA(
  state: PoolState,
  amountIn: string,
  fee: string = DEFAULT_SWAP_FEE
): SwapResult {
  const decAmountIn = new Decimal(amountIn)
  const decFee = new Decimal(fee)
  
  const feeMultiplier = new Decimal(1).sub(decFee)
  const inWithFee = decAmountIn.mul(feeMultiplier)
  
  const numerator = inWithFee.mul(state.reserveA)
  const denominator = state.reserveB.add(inWithFee)
  const amountOut = numerator.div(denominator)
  
  const newReserveA = state.reserveA.sub(amountOut)
  const newReserveB = state.reserveB.add(decAmountIn)
  
  const newState = createPoolState(newReserveA, newReserveB, state.totalLP)
  
  return {
    newState,
    lpDelta: new Decimal(0),
    amountOut,
    details: `Swapped ${amountIn} B → ${amountOut.toFixed()} A (fee: ${decFee.mul(100).toFixed(2)}%)`,
  }
}

/**
 * Formats a Decimal value for display with specified precision.
 * 
 * Removes trailing zeros for cleaner display while maintaining
 * accuracy up to the specified decimal places.
 * 
 * @param value - Decimal value to format
 * @param decimals - Maximum decimal places to show (default 18)
 * @returns Formatted string representation
 */
export function formatDecimal(value: Decimal, decimals: number = 18): string {
  const fixed = value.toFixed(decimals)
  const trimmed = fixed.replace(/\.?0+$/, '')
  return trimmed || '0'
}

/**
 * Validates that a string represents a valid positive decimal number.
 * 
 * @param value - String to validate
 * @returns true if valid positive number, false otherwise
 */
export function isValidPositiveDecimal(value: string): boolean {
  if (!value || value.trim() === '') return false
  try {
    const dec = new Decimal(value)
    return dec.isPositive() && dec.isFinite()
  } catch {
    return false
  }
}
