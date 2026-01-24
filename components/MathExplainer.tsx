'use client'

import { useState } from 'react'

export default function MathExplainer() {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <div className="card">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-left"
      >
        <h2 className="section-title mb-0">AMM Math Explained</h2>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-5 w-5 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-4 text-sm">
          <section>
            <h3 className="font-semibold text-gray-800 mb-2">Constant Product Invariant</h3>
            <div className="bg-gray-50 rounded-md p-3 font-mono text-center">
              x · y = k
            </div>
            <p className="text-gray-600 mt-2">
              The core formula of Uniswap V2. The product of reserves must stay constant
              (or increase due to fees). This creates the characteristic hyperbolic curve.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-800 mb-2">Spot Price</h3>
            <div className="bg-gray-50 rounded-md p-3 font-mono text-center">
              price(A in B) = reserveB / reserveA
            </div>
            <p className="text-gray-600 mt-2">
              The marginal price for an infinitesimally small trade. Actual execution
              price for larger trades will differ due to slippage.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-800 mb-2">Swap Formula (with 0.30% fee)</h3>
            <div className="bg-gray-50 rounded-md p-3 font-mono text-xs space-y-1">
              <div>inWithFee = amountIn × (1 - 0.003)</div>
              <div>amountOut = (inWithFee × reserveOut) / (reserveIn + inWithFee)</div>
            </div>
            <p className="text-gray-600 mt-2">
              The fee is deducted from input before calculating output. The fee stays
              in the pool, increasing k over time and benefiting LP holders.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-800 mb-2">LP Token Formulas</h3>
            <div className="bg-gray-50 rounded-md p-3 font-mono text-xs space-y-2">
              <div>
                <span className="text-gray-500">Initial:</span>{' '}
                LP = √(amountA × amountB)
              </div>
              <div>
                <span className="text-gray-500">Add:</span>{' '}
                LP = min(amountA × totalLP / reserveA, amountB × totalLP / reserveB)
              </div>
              <div>
                <span className="text-gray-500">Remove:</span>{' '}
                outA = burnLP × reserveA / totalLP
              </div>
            </div>
            <p className="text-gray-600 mt-2">
              LP tokens represent proportional ownership of the pool. The initial
              mint uses geometric mean; subsequent mints are proportional to contribution.
            </p>
          </section>

          <section>
            <h3 className="font-semibold text-gray-800 mb-2">Impermanent Loss (IL)</h3>
            <div className="bg-gray-50 rounded-md p-3 font-mono text-xs space-y-2">
              <div>price_ratio = current_price / initial_price</div>
              <div>IL = 2 × √(price_ratio) / (1 + price_ratio) - 1</div>
            </div>
            <p className="text-gray-600 mt-2">
              Impermanent loss measures how much value an LP loses compared to simply holding
              the initial tokens. It&apos;s called &quot;impermanent&quot; because it only becomes permanent
              when you withdraw. If price returns to entry, IL goes to zero.
            </p>
            <div className="mt-2 bg-red-50 rounded p-2 text-xs text-red-700">
              <strong>IL Examples:</strong> 1.25x price change = -0.6% IL, 2x = -5.7%, 3x = -13.4%, 5x = -25.5%
            </div>
          </section>

          <section className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
            <h3 className="font-semibold text-yellow-800 mb-1">Important Notes</h3>
            <ul className="text-yellow-700 text-xs space-y-1 list-disc list-inside">
              <li>This simulator ignores gas costs and blockchain latency</li>
              <li>Real pools have minimum liquidity locks (1000 wei)</li>
              <li>No slippage protection or price impact warnings</li>
              <li>Single pool only (no routing through multiple pools)</li>
            </ul>
          </section>
        </div>
      )}
    </div>
  )
}
