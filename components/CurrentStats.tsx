'use client'

import { useMemo } from 'react'

import { StateTransition } from '@/lib/types'

interface CurrentStatsProps {
  transitions: StateTransition[]
}

function calculateImpermanentLoss(initialPrice: number, currentPrice: number): number {
  if (initialPrice <= 0 || currentPrice <= 0) return 0
  
  const priceRatio = currentPrice / initialPrice
  
  const ilFactor = (2 * Math.sqrt(priceRatio)) / (1 + priceRatio) - 1
  
  return ilFactor * 100
}

function formatPrice(value: number): string {
  if (value === 0) return '0'
  if (value >= 1000000) return value.toExponential(4)
  if (value >= 1000) return value.toFixed(2)
  if (value >= 1) return value.toFixed(6)
  if (value >= 0.0001) return value.toFixed(8)
  return value.toExponential(4)
}

export default function CurrentStats({ transitions }: CurrentStatsProps) {
  const stats = useMemo(() => {
    if (transitions.length === 0) {
      return null
    }

    const initial = transitions[0]
    const current = transitions[transitions.length - 1]

    const initialPriceAinB = parseFloat(initial.price)
    const currentPriceAinB = parseFloat(current.price)
    const currentPriceBinA = currentPriceAinB > 0 ? 1 / currentPriceAinB : 0

    const priceChangePercent = initialPriceAinB > 0
      ? ((currentPriceAinB - initialPriceAinB) / initialPriceAinB) * 100
      : 0

    const impermanentLoss = calculateImpermanentLoss(initialPriceAinB, currentPriceAinB)

    return {
      currentPriceAinB,
      currentPriceBinA,
      initialPriceAinB,
      priceChangePercent,
      impermanentLoss,
      reserveA: current.reserveA,
      reserveB: current.reserveB,
      totalLP: current.totalLP,
      k: current.k,
    }
  }, [transitions])

  if (!stats) {
    return (
      <div className="card bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <p className="text-gray-500 text-center">
          Set initial reserves to see pool statistics
        </p>
      </div>
    )
  }

  const ilColorClass = stats.impermanentLoss < -1
    ? 'text-red-600'
    : stats.impermanentLoss < -0.1
      ? 'text-orange-600'
      : 'text-green-600'

  const priceChangeColorClass = stats.priceChangePercent > 0
    ? 'text-green-600'
    : stats.priceChangePercent < 0
      ? 'text-red-600'
      : 'text-gray-600'

  return (
    <div className="card bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-3 bg-white rounded-lg shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
            Price of A in B
          </p>
          <p className="text-xl font-bold text-blue-600">
            {formatPrice(stats.currentPriceAinB)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            1 A = {formatPrice(stats.currentPriceAinB)} B
          </p>
        </div>

        <div className="text-center p-3 bg-white rounded-lg shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
            Price of B in A
          </p>
          <p className="text-xl font-bold text-purple-600">
            {formatPrice(stats.currentPriceBinA)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            1 B = {formatPrice(stats.currentPriceBinA)} A
          </p>
        </div>

        <div className="text-center p-3 bg-white rounded-lg shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
            Price Change
          </p>
          <p className={`text-xl font-bold ${priceChangeColorClass}`}>
            {stats.priceChangePercent >= 0 ? '+' : ''}{stats.priceChangePercent.toFixed(2)}%
          </p>
          <p className="text-xs text-gray-500 mt-1">
            from {formatPrice(stats.initialPriceAinB)}
          </p>
        </div>

        <div className="text-center p-3 bg-white rounded-lg shadow-sm">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
            Impermanent Loss
          </p>
          <p className={`text-xl font-bold ${ilColorClass}`}>
            {stats.impermanentLoss.toFixed(4)}%
          </p>
          <p className="text-xs text-gray-500 mt-1">
            vs HODL
          </p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-blue-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Reserve A:</span>
            <span className="ml-2 font-mono font-medium">{formatPrice(parseFloat(stats.reserveA))}</span>
          </div>
          <div>
            <span className="text-gray-500">Reserve B:</span>
            <span className="ml-2 font-mono font-medium">{formatPrice(parseFloat(stats.reserveB))}</span>
          </div>
          <div>
            <span className="text-gray-500">Total LP:</span>
            <span className="ml-2 font-mono font-medium">{formatPrice(parseFloat(stats.totalLP))}</span>
          </div>
          <div>
            <span className="text-gray-500">k (x·y):</span>
            <span className="ml-2 font-mono font-medium">{formatPrice(parseFloat(stats.k))}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
        <strong>Impermanent Loss Explained:</strong> IL measures the difference between holding tokens in the pool vs simply holding them. 
        IL = 2√(price_ratio) / (1 + price_ratio) - 1. A value of -5% means LPs have 5% less value than if they had just held.
      </div>
    </div>
  )
}
