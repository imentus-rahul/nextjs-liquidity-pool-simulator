'use client'

import { isValidPositiveDecimal } from '@/lib/pool-math'
import { InitialPoolParams } from '@/lib/types'

interface InitialPoolFormProps {
  params: InitialPoolParams
  onChange: (params: InitialPoolParams) => void
  disabled?: boolean
}

export default function InitialPoolForm({
  params,
  onChange,
  disabled = false,
}: InitialPoolFormProps) {
  const handleReserveAChange = (value: string) => {
    onChange({ ...params, reserveA: value })
  }

  const handleReserveBChange = (value: string) => {
    onChange({ ...params, reserveB: value })
  }

  const isValidA = params.reserveA === '' || isValidPositiveDecimal(params.reserveA)
  const isValidB = params.reserveB === '' || isValidPositiveDecimal(params.reserveB)

  return (
    <div className="card">
      <h2 className="section-title">Initial Pool Setup</h2>
      <p className="text-sm text-gray-600 mb-4">
        Set the initial reserves for Token A and Token B. This establishes the starting price.
      </p>
      
      <div className="space-y-4">
        <div>
          <label htmlFor="reserveA" className="label">
            Reserve A (Token A)
          </label>
          <input
            id="reserveA"
            type="text"
            inputMode="decimal"
            value={params.reserveA}
            onChange={(e) => handleReserveAChange(e.target.value)}
            placeholder="e.g., 1000"
            className={`input-field ${!isValidA ? 'border-red-500 focus:ring-red-500' : ''}`}
            disabled={disabled}
          />
          {!isValidA && (
            <p className="text-red-500 text-xs mt-1">Enter a valid positive number</p>
          )}
        </div>

        <div>
          <label htmlFor="reserveB" className="label">
            Reserve B (Token B)
          </label>
          <input
            id="reserveB"
            type="text"
            inputMode="decimal"
            value={params.reserveB}
            onChange={(e) => handleReserveBChange(e.target.value)}
            placeholder="e.g., 2000"
            className={`input-field ${!isValidB ? 'border-red-500 focus:ring-red-500' : ''}`}
            disabled={disabled}
          />
          {!isValidB && (
            <p className="text-red-500 text-xs mt-1">Enter a valid positive number</p>
          )}
        </div>

        {isValidPositiveDecimal(params.reserveA) && isValidPositiveDecimal(params.reserveB) && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p className="text-sm text-blue-800">
              <span className="font-medium">Initial Price:</span>{' '}
              1 A = {(parseFloat(params.reserveB) / parseFloat(params.reserveA)).toFixed(6)} B
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
