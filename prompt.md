You are a senior frontend engineer + DeFi educator. Build a complete Next.js (App Router) project that visually explains how a Uniswap V2 liquidity pool (constant product AMM) works. No backend. It must be deployable to Vercel.

Hard requirements:
- Next.js + TypeScript
- No backend services (no Express, no API routes required)
- Use Decimal.js for all math with 18-decimal style precision (high internal precision, display ~18dp)
- Allow the user to:
  1) input initial pool liquidity: reserveA + reserveB
  2) add liquidity at different time intervals (day field)
  3) remove liquidity at different time intervals (day field) by specifying LP tokens burned
  4) swap Token A → Token B and Token B → Token A with different quantities
- Show:
  - a full state table (every state transition) including:
    step, day, action type, reserves A/B, price, k=x*y, total LP supply, LP delta, and action details
  - a line chart of price over time (price(A in B) = reserveB / reserveA)
- Provide:
  - Reset button that clears all actions and resets the table to initial state
  - Clear UI/UX: left chart + table; right inputs + action builder + action list
  - README with:
    - how to run locally
    - how to deploy to Vercel
    - “how to explain to a client in 20 seconds”
    - what the simulator models vs ignores

Math requirements (explain visually in the UI):
- Constant product invariant: x · y = k
- Spot price (approx): price(A in B) = reserveB / reserveA
- Exact-in swap with fee (default 0.30%):
  inWithFee = in * (1 - fee)
  out = (inWithFee * reserveOut) / (reserveIn + inWithFee)
- Liquidity mint/burn (Uniswap V2-ish):
  - init: LP = sqrt(amountA * amountB)
  - add: LP = min(amountA * totalLP / reserveA, amountB * totalLP / reserveB)
  - remove: outA = burnLP * reserveA / totalLP ; outB = burnLP * reserveB / totalLP

Implementation detail:
- Actions must be stored and the timeline must be recomputed deterministically by sorting actions by day.
- Use Recharts for charts.
- Use extensive comments in math code.

Output:
- Provide complete working codebase with file tree and README.
- Must run with: npm install && npm run dev
- Must deploy to Vercel with zero config.
