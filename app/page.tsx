'use client'

import { useMemo, useState } from 'react'

import ActionBuilder from '@/components/ActionBuilder'
import ActionList from '@/components/ActionList'
import CurrentStats from '@/components/CurrentStats'
import InitialPoolForm from '@/components/InitialPoolForm'
import MathExplainer from '@/components/MathExplainer'
import PriceChart from '@/components/PriceChart'
import StateTable from '@/components/StateTable'
import { isValidPositiveDecimal } from '@/lib/pool-math'
import { computeTimeline, extractChartData } from '@/lib/state-engine'
import { Action, InitialPoolParams } from '@/lib/types'

const DEFAULT_INITIAL_PARAMS: InitialPoolParams = {
  reserveA: '1000',
  reserveB: '2000',
}

export default function HomePage() {
  const [initialParams, setInitialParams] = useState<InitialPoolParams>(DEFAULT_INITIAL_PARAMS)
  const [actions, setActions] = useState<Action[]>([])

  const isPoolValid = useMemo(() => {
    return (
      isValidPositiveDecimal(initialParams.reserveA) &&
      isValidPositiveDecimal(initialParams.reserveB)
    )
  }, [initialParams])

  const timeline = useMemo(() => {
    if (!isPoolValid) return []
    return computeTimeline(initialParams.reserveA, initialParams.reserveB, actions)
  }, [initialParams, actions, isPoolValid])

  const chartData = useMemo(() => {
    return extractChartData(timeline)
  }, [timeline])

  const handleAddAction = (action: Action) => {
    setActions((prev) => [...prev, action])
  }

  const handleRemoveAction = (id: string) => {
    setActions((prev) => prev.filter((a) => a.id !== id))
  }

  const handleClearActions = () => {
    setActions([])
  }

  const handleReset = () => {
    setInitialParams(DEFAULT_INITIAL_PARAMS)
    setActions([])
  }

  return (
    <main className="min-h-screen p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Uniswap V2 Pool Simulator
          </h1>
          <p className="text-gray-600 mt-1">
            Interactive visualization of constant product AMM mechanics
          </p>
        </header>

        <div className="mb-6">
          <CurrentStats transitions={timeline} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <PriceChart data={chartData} />
            <StateTable transitions={timeline} />
          </div>

          <div className="space-y-6">
            <InitialPoolForm
              params={initialParams}
              onChange={setInitialParams}
            />

            <ActionBuilder
              onAddAction={handleAddAction}
              disabled={!isPoolValid}
            />

            <ActionList
              actions={actions}
              onRemoveAction={handleRemoveAction}
              onClearAll={handleClearActions}
            />

            <MathExplainer />

            <div className="card">
              <button
                onClick={handleReset}
                className="btn-danger w-full"
              >
                Reset Everything
              </button>
              <p className="text-xs text-gray-500 mt-2 text-center">
                Clears all actions and resets to default initial state
              </p>
            </div>
          </div>
        </div>

        <footer className="mt-8 pt-6 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>
            Educational tool for understanding Uniswap V2 AMM mechanics.
            <br />
            Not financial advice. Does not connect to any blockchain.
          </p>
        </footer>
      </div>
    </main>
  )
}
