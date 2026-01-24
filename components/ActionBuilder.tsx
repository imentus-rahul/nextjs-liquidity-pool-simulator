'use client'

import { useState } from 'react'

import { isValidPositiveDecimal } from '@/lib/pool-math'
import { generateActionId } from '@/lib/state-engine'
import { Action, ActionType } from '@/lib/types'

interface ActionBuilderProps {
  onAddAction: (action: Action) => void
  disabled?: boolean
}

const ACTION_LABELS: Record<ActionType, string> = {
  init: 'Initialize',
  add_liquidity: 'Add Liquidity',
  remove_liquidity: 'Remove Liquidity',
  swap_a_to_b: 'Swap A → B',
  swap_b_to_a: 'Swap B → A',
}

type BuildableActionType = Exclude<ActionType, 'init'>

export default function ActionBuilder({ onAddAction, disabled = false }: ActionBuilderProps) {
  const [actionType, setActionType] = useState<BuildableActionType>('add_liquidity')
  const [day, setDay] = useState('1')
  const [amountA, setAmountA] = useState('')
  const [amountB, setAmountB] = useState('')
  const [lpTokens, setLpTokens] = useState('')
  const [swapAmount, setSwapAmount] = useState('')

  const resetForm = () => {
    setAmountA('')
    setAmountB('')
    setLpTokens('')
    setSwapAmount('')
  }

  const isFormValid = (): boolean => {
    if (!isValidPositiveDecimal(day) || parseInt(day) < 0) return false

    switch (actionType) {
      case 'add_liquidity':
        return isValidPositiveDecimal(amountA) && isValidPositiveDecimal(amountB)
      case 'remove_liquidity':
        return isValidPositiveDecimal(lpTokens)
      case 'swap_a_to_b':
      case 'swap_b_to_a':
        return isValidPositiveDecimal(swapAmount)
      default:
        return false
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid() || disabled) return

    const action: Action = {
      id: generateActionId(),
      type: actionType,
      day: parseInt(day),
    }

    switch (actionType) {
      case 'add_liquidity':
        action.amountA = amountA
        action.amountB = amountB
        break
      case 'remove_liquidity':
        action.lpTokens = lpTokens
        break
      case 'swap_a_to_b':
      case 'swap_b_to_a':
        action.swapAmount = swapAmount
        break
    }

    onAddAction(action)
    resetForm()
  }

  const renderActionFields = () => {
    switch (actionType) {
      case 'add_liquidity':
        return (
          <>
            <div>
              <label htmlFor="amountA" className="label">
                Amount A
              </label>
              <input
                id="amountA"
                type="text"
                inputMode="decimal"
                value={amountA}
                onChange={(e) => setAmountA(e.target.value)}
                placeholder="e.g., 100"
                className="input-field"
                disabled={disabled}
              />
            </div>
            <div>
              <label htmlFor="amountB" className="label">
                Amount B
              </label>
              <input
                id="amountB"
                type="text"
                inputMode="decimal"
                value={amountB}
                onChange={(e) => setAmountB(e.target.value)}
                placeholder="e.g., 200"
                className="input-field"
                disabled={disabled}
              />
            </div>
          </>
        )

      case 'remove_liquidity':
        return (
          <div>
            <label htmlFor="lpTokens" className="label">
              LP Tokens to Burn
            </label>
            <input
              id="lpTokens"
              type="text"
              inputMode="decimal"
              value={lpTokens}
              onChange={(e) => setLpTokens(e.target.value)}
              placeholder="e.g., 50"
              className="input-field"
              disabled={disabled}
            />
          </div>
        )

      case 'swap_a_to_b':
        return (
          <div>
            <label htmlFor="swapAmountAtoB" className="label">
              Amount A to Swap
            </label>
            <input
              id="swapAmountAtoB"
              type="text"
              inputMode="decimal"
              value={swapAmount}
              onChange={(e) => setSwapAmount(e.target.value)}
              placeholder="e.g., 10"
              className="input-field"
              disabled={disabled}
            />
          </div>
        )

      case 'swap_b_to_a':
        return (
          <div>
            <label htmlFor="swapAmountBtoA" className="label">
              Amount B to Swap
            </label>
            <input
              id="swapAmountBtoA"
              type="text"
              inputMode="decimal"
              value={swapAmount}
              onChange={(e) => setSwapAmount(e.target.value)}
              placeholder="e.g., 20"
              className="input-field"
              disabled={disabled}
            />
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="card">
      <h2 className="section-title">Add Action</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="actionType" className="label">
              Action Type
            </label>
            <select
              id="actionType"
              value={actionType}
              onChange={(e) => {
                setActionType(e.target.value as BuildableActionType)
                resetForm()
              }}
              className="input-field"
              disabled={disabled}
            >
              <option value="add_liquidity">{ACTION_LABELS.add_liquidity}</option>
              <option value="remove_liquidity">{ACTION_LABELS.remove_liquidity}</option>
              <option value="swap_a_to_b">{ACTION_LABELS.swap_a_to_b}</option>
              <option value="swap_b_to_a">{ACTION_LABELS.swap_b_to_a}</option>
            </select>
          </div>

          <div>
            <label htmlFor="day" className="label">
              Day
            </label>
            <input
              id="day"
              type="number"
              min="0"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="input-field"
              disabled={disabled}
            />
          </div>
        </div>

        {renderActionFields()}

        <button
          type="submit"
          disabled={!isFormValid() || disabled}
          className="btn-primary w-full"
        >
          Add Action
        </button>
      </form>
    </div>
  )
}
