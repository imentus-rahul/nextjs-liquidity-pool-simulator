'use client'

import { ActionType, StateTransition } from '@/lib/types'

interface StateTableProps {
  transitions: StateTransition[]
}

const ACTION_LABELS: Record<ActionType, string> = {
  init: 'Init',
  add_liquidity: 'Add Liq',
  remove_liquidity: 'Remove Liq',
  swap_a_to_b: 'Swap A→B',
  swap_b_to_a: 'Swap B→A',
}

const ACTION_COLORS: Record<ActionType, string> = {
  init: 'bg-purple-100 text-purple-800',
  add_liquidity: 'bg-green-100 text-green-800',
  remove_liquidity: 'bg-red-100 text-red-800',
  swap_a_to_b: 'bg-blue-100 text-blue-800',
  swap_b_to_a: 'bg-orange-100 text-orange-800',
}

function formatNumber(value: string): string {
  const num = parseFloat(value)
  if (isNaN(num)) return value
  
  if (Math.abs(num) >= 1e9) {
    return (num / 1e9).toFixed(2) + 'B'
  }
  if (Math.abs(num) >= 1e6) {
    return (num / 1e6).toFixed(2) + 'M'
  }
  if (Math.abs(num) >= 1e3) {
    return (num / 1e3).toFixed(2) + 'K'
  }
  if (Math.abs(num) < 0.0001 && num !== 0) {
    return num.toExponential(4)
  }
  
  const decimals = Math.abs(num) < 1 ? 6 : Math.abs(num) < 100 ? 4 : 2
  return num.toFixed(decimals).replace(/\.?0+$/, '')
}

export default function StateTable({ transitions }: StateTableProps) {
  if (transitions.length === 0) {
    return (
      <div className="card">
        <h2 className="section-title">State History</h2>
        <p className="text-gray-500 text-sm italic">
          Set initial reserves to see the pool state.
        </p>
      </div>
    )
  }

  return (
    <div className="card">
      <h2 className="section-title">State History</h2>
      
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-2 px-2 font-medium text-gray-600">Step</th>
              <th className="text-left py-2 px-2 font-medium text-gray-600">Day</th>
              <th className="text-left py-2 px-2 font-medium text-gray-600">Action</th>
              <th className="text-right py-2 px-2 font-medium text-gray-600">Reserve A</th>
              <th className="text-right py-2 px-2 font-medium text-gray-600">Reserve B</th>
              <th className="text-right py-2 px-2 font-medium text-gray-600">Price (A in B)</th>
              <th className="text-right py-2 px-2 font-medium text-gray-600">k = x·y</th>
              <th className="text-right py-2 px-2 font-medium text-gray-600">Total LP</th>
              <th className="text-right py-2 px-2 font-medium text-gray-600">LP Δ</th>
              <th className="text-left py-2 px-2 font-medium text-gray-600 min-w-[200px]">Details</th>
            </tr>
          </thead>
          <tbody>
            {transitions.map((t, idx) => (
              <tr
                key={`${t.step}-${t.actionId}`}
                className={`border-b border-gray-100 hover:bg-gray-50 ${
                  idx === 0 ? 'bg-purple-50' : ''
                }`}
              >
                <td className="py-2 px-2 font-mono text-gray-500">{t.step}</td>
                <td className="py-2 px-2 font-mono">{t.day}</td>
                <td className="py-2 px-2">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${ACTION_COLORS[t.actionType]}`}
                  >
                    {ACTION_LABELS[t.actionType]}
                  </span>
                </td>
                <td className="py-2 px-2 text-right font-mono">{formatNumber(t.reserveA)}</td>
                <td className="py-2 px-2 text-right font-mono">{formatNumber(t.reserveB)}</td>
                <td className="py-2 px-2 text-right font-mono text-blue-600 font-medium">
                  {formatNumber(t.price)}
                </td>
                <td className="py-2 px-2 text-right font-mono text-gray-500">
                  {formatNumber(t.k)}
                </td>
                <td className="py-2 px-2 text-right font-mono">{formatNumber(t.totalLP)}</td>
                <td
                  className={`py-2 px-2 text-right font-mono ${
                    t.lpDelta.startsWith('+')
                      ? 'text-green-600'
                      : t.lpDelta.startsWith('-')
                        ? 'text-red-600'
                        : 'text-gray-500'
                  }`}
                >
                  {t.lpDelta === '0' ? '-' : formatNumber(t.lpDelta)}
                </td>
                <td className="py-2 px-2 text-xs text-gray-600 max-w-[250px] truncate" title={t.details}>
                  {t.details}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <p className="text-xs text-gray-500 mt-3">
        {transitions.length} state{transitions.length !== 1 ? 's' : ''} recorded
      </p>
    </div>
  )
}
