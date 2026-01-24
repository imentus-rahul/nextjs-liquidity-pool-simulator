import Decimal from 'decimal.js'

import {
  addLiquidity,
  formatDecimal,
  initializePool,
  removeLiquidity,
  swapAForB,
  swapBForA,
} from './pool-math'
import { Action, DISPLAY_DECIMALS, PoolState, StateTransition } from './types'

/**
 * Computes the complete timeline of pool state transitions from an initial
 * state and a list of actions.
 * 
 * This function implements deterministic replay: given the same initial
 * parameters and actions, it will always produce the same output. This is
 * achieved by:
 * 
 * 1. Sorting actions by day (stable sort to preserve order within same day)
 * 2. Applying the initial pool creation as step 0
 * 3. Sequentially applying each action and recording the state transition
 * 
 * The timeline is recomputed from scratch whenever inputs change, ensuring
 * the UI always shows a consistent state.
 * 
 * @param initialReserveA - Initial amount of Token A in the pool
 * @param initialReserveB - Initial amount of Token B in the pool
 * @param actions - List of actions to apply (will be sorted by day)
 * @returns Array of state transitions for display in table and chart
 */
export function computeTimeline(
  initialReserveA: string,
  initialReserveB: string,
  actions: Action[]
): StateTransition[] {
  const transitions: StateTransition[] = []
  
  if (!initialReserveA || !initialReserveB) {
    return transitions
  }
  
  try {
    new Decimal(initialReserveA)
    new Decimal(initialReserveB)
  } catch {
    return transitions
  }
  
  const initResult = initializePool(initialReserveA, initialReserveB)
  let currentState: PoolState = initResult.newState
  
  transitions.push({
    step: 0,
    day: 0,
    actionType: 'init',
    actionId: 'init',
    reserveA: formatDecimal(currentState.reserveA, DISPLAY_DECIMALS),
    reserveB: formatDecimal(currentState.reserveB, DISPLAY_DECIMALS),
    price: formatDecimal(currentState.price, DISPLAY_DECIMALS),
    k: formatDecimal(currentState.k, DISPLAY_DECIMALS),
    totalLP: formatDecimal(currentState.totalLP, DISPLAY_DECIMALS),
    lpDelta: `+${formatDecimal(initResult.lpDelta, DISPLAY_DECIMALS)}`,
    details: initResult.details,
  })
  
  const sortedActions = [...actions].sort((a, b) => {
    if (a.day !== b.day) return a.day - b.day
    return 0
  })
  
  for (let i = 0; i < sortedActions.length; i++) {
    const action = sortedActions[i]
    const result = applyAction(currentState, action)
    
    if (!result) continue
    
    currentState = result.newState
    
    const lpDeltaStr = result.lpDelta.isZero()
      ? '0'
      : result.lpDelta.isPositive()
        ? `+${formatDecimal(result.lpDelta, DISPLAY_DECIMALS)}`
        : formatDecimal(result.lpDelta, DISPLAY_DECIMALS)
    
    transitions.push({
      step: i + 1,
      day: action.day,
      actionType: action.type,
      actionId: action.id,
      reserveA: formatDecimal(currentState.reserveA, DISPLAY_DECIMALS),
      reserveB: formatDecimal(currentState.reserveB, DISPLAY_DECIMALS),
      price: formatDecimal(currentState.price, DISPLAY_DECIMALS),
      k: formatDecimal(currentState.k, DISPLAY_DECIMALS),
      totalLP: formatDecimal(currentState.totalLP, DISPLAY_DECIMALS),
      lpDelta: lpDeltaStr,
      details: result.details,
    })
  }
  
  return transitions
}

/**
 * Applies a single action to the pool state and returns the result.
 * 
 * Handles all action types:
 * - add_liquidity: Add tokens and receive LP
 * - remove_liquidity: Burn LP and receive tokens
 * - swap_a_to_b: Trade Token A for Token B
 * - swap_b_to_a: Trade Token B for Token A
 * 
 * @param state - Current pool state
 * @param action - Action to apply
 * @returns Result of applying the action, or null if invalid
 */
function applyAction(
  state: PoolState,
  action: Action
): { newState: PoolState; lpDelta: Decimal; details: string } | null {
  try {
    switch (action.type) {
      case 'add_liquidity': {
        if (!action.amountA || !action.amountB) return null
        return addLiquidity(state, action.amountA, action.amountB)
      }
      
      case 'remove_liquidity': {
        if (!action.lpTokens) return null
        const lpToBurn = new Decimal(action.lpTokens)
        if (lpToBurn.gt(state.totalLP)) {
          return {
            newState: state,
            lpDelta: new Decimal(0),
            details: `ERROR: Cannot burn ${action.lpTokens} LP (only ${formatDecimal(state.totalLP)} available)`,
          }
        }
        return removeLiquidity(state, action.lpTokens)
      }
      
      case 'swap_a_to_b': {
        if (!action.swapAmount) return null
        const amountIn = new Decimal(action.swapAmount)
        if (amountIn.gt(state.reserveA.mul(0.3))) {
          console.warn('Large swap detected - high slippage expected')
        }
        return swapAForB(state, action.swapAmount)
      }
      
      case 'swap_b_to_a': {
        if (!action.swapAmount) return null
        return swapBForA(state, action.swapAmount)
      }
      
      default:
        return null
    }
  } catch (error) {
    console.error('Error applying action:', action, error)
    return null
  }
}

/**
 * Extracts chart data points from the timeline for the price chart.
 * 
 * Each data point contains:
 * - day: X-axis value
 * - price: Y-axis value (spot price of A in terms of B)
 * - step: For tooltip display
 * 
 * @param transitions - Array of state transitions
 * @returns Array of chart data points
 */
export function extractChartData(
  transitions: StateTransition[]
): Array<{ day: number; price: number; step: number }> {
  return transitions.map((t) => ({
    day: t.day,
    price: parseFloat(t.price),
    step: t.step,
  }))
}

/**
 * Generates a unique ID for new actions.
 * Combines timestamp with random suffix to ensure uniqueness even
 * when creating multiple actions rapidly.
 */
export function generateActionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}
