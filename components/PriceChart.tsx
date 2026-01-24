'use client'

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

interface ChartDataPoint {
  day: number
  price: number
  step: number
}

interface PriceChartProps {
  data: ChartDataPoint[]
}

export default function PriceChart({ data }: PriceChartProps) {
  if (data.length === 0) {
    return (
      <div className="card h-64 flex items-center justify-center">
        <p className="text-gray-500 text-sm italic">
          Set initial reserves to see the price chart.
        </p>
      </div>
    )
  }

  const prices = data.map((d) => d.price)
  const minPrice = Math.min(...prices)
  const maxPrice = Math.max(...prices)
  const padding = (maxPrice - minPrice) * 0.1 || maxPrice * 0.1 || 1
  
  const yMin = Math.max(0, minPrice - padding)
  const yMax = maxPrice + padding

  return (
    <div className="card">
      <h2 className="section-title">Price Over Time</h2>
      <p className="text-xs text-gray-500 mb-4">
        Spot price of Token A in terms of Token B (reserveB / reserveA)
      </p>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="day"
              label={{ value: 'Day', position: 'bottom', offset: -5 }}
              tick={{ fontSize: 12 }}
              stroke="#6b7280"
            />
            <YAxis
              domain={[yMin, yMax]}
              tickFormatter={(value) => value.toFixed(2)}
              label={{ value: 'Price (A in B)', angle: -90, position: 'insideLeft' }}
              tick={{ fontSize: 12 }}
              stroke="#6b7280"
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as ChartDataPoint
                  return (
                    <div className="bg-white border border-gray-200 rounded-md shadow-lg p-2">
                      <p className="text-xs text-gray-500">Step {data.step}, Day {data.day}</p>
                      <p className="text-sm font-medium">
                        Price: <span className="text-blue-600">{data.price.toFixed(6)}</span>
                      </p>
                    </div>
                  )
                }
                return null
              }}
            />
            <Legend />
            <Line
              type="stepAfter"
              dataKey="price"
              name="Price (A in B)"
              stroke="#2563eb"
              strokeWidth={2}
              dot={{ fill: '#2563eb', r: 4 }}
              activeDot={{ r: 6, fill: '#1d4ed8' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
