'use client'

import { Action, ActionType } from '@/lib/types'

interface ActionListProps {
  actions: Action[]
  onRemoveAction: (id: string) => void
  onClearAll: () => void
}

const ACTION_LABELS: Record<ActionType, string> = {
  init: 'Initialize',
  add_liquidity: 'Add Liquidity',
  remove_liquidity: 'Remove Liquidity',
  swap_a_to_b: 'Swap A → B',
  swap_b_to_a: 'Swap B → A',
}

const ACTION_COLORS: Record<ActionType, string> = {
  init: 'bg-purple-100 text-purple-800',
  add_liquidity: 'bg-green-100 text-green-800',
  remove_liquidity: 'bg-red-100 text-red-800',
  swap_a_to_b: 'bg-blue-100 text-blue-800',
  swap_b_to_a: 'bg-orange-100 text-orange-800',
}

function formatActionDetails(action: Action): string {
  switch (action.type) {
    case 'add_liquidity':
      return `+${action.amountA} A, +${action.amountB} B`
    case 'remove_liquidity':
      return `Burn ${action.lpTokens} LP`
    case 'swap_a_to_b':
      return `${action.swapAmount} A → B`
    case 'swap_b_to_a':
      return `${action.swapAmount} B → A`
    default:
      return ''
  }
}

export default function ActionList({ actions, onRemoveAction, onClearAll }: ActionListProps) {
  const sortedActions = [...actions].sort((a, b) => a.day - b.day)

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h2 className="section-title mb-0">Pending Actions</h2>
        {actions.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-sm text-red-600 hover:text-red-800 hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      {actions.length === 0 ? (
        <p className="text-gray-500 text-sm italic">
          No actions added yet. Use the form above to add actions.
        </p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin">
          {sortedActions.map((action) => (
            <div
              key={action.id}
              className="flex items-center justify-between p-2 bg-gray-50 rounded-md border border-gray-200"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs text-gray-500 font-mono w-12 shrink-0">
                  Day {action.day}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${ACTION_COLORS[action.type]}`}
                >
                  {ACTION_LABELS[action.type]}
                </span>
                <span className="text-sm text-gray-700 truncate">
                  {formatActionDetails(action)}
                </span>
              </div>
              <button
                onClick={() => onRemoveAction(action.id)}
                className="text-gray-400 hover:text-red-600 ml-2 shrink-0"
                title="Remove action"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {actions.length > 0 && (
        <p className="text-xs text-gray-500 mt-2">
          {actions.length} action{actions.length !== 1 ? 's' : ''} queued
        </p>
      )}
    </div>
  )
}
