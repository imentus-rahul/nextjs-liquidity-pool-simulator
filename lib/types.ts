import Decimal from 'decimal.js'

export type ActionType = 
  | 'init' 
  | 'add_liquidity' 
  | 'remove_liquidity' 
  | 'swap_a_to_b' 
  | 'swap_b_to_a'

export interface Action {
  id: string
  type: ActionType
  day: number
  amountA?: string
  amountB?: string
  lpTokens?: string
  swapAmount?: string
}

export interface PoolState {
  reserveA: Decimal
  reserveB: Decimal
  k: Decimal
  price: Decimal
  totalLP: Decimal
}

export interface StateTransition {
  step: number
  day: number
  actionType: ActionType
  actionId: string
  reserveA: string
  reserveB: string
  price: string
  k: string
  totalLP: string
  lpDelta: string
  details: string
}

export interface InitialPoolParams {
  reserveA: string
  reserveB: string
}

export interface PoolMathResult {
  newState: PoolState
  lpDelta: Decimal
  details: string
}

export interface SwapResult extends PoolMathResult {
  amountOut: Decimal
}

export interface RemoveLiquidityResult extends PoolMathResult {
  outA: Decimal
  outB: Decimal
}

export const DISPLAY_DECIMALS = 18
export const INTERNAL_PRECISION = 36
export const DEFAULT_SWAP_FEE = '0.003'
