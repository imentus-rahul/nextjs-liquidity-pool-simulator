# Uniswap V2 Pool Simulator

An interactive, educational web application that visualizes how Uniswap V2 constant product AMM (Automated Market Maker) pools work. Built with Next.js 14, TypeScript, and Recharts.

## Features

- **Live Price Display**: Real-time prices of Token A and Token B shown prominently at the top
- **Impermanent Loss Calculator**: Explicit IL calculation comparing LP value vs HODL strategy
- **Initialize Pool**: Set initial token reserves to establish the starting price
- **Add Liquidity**: Deposit tokens and receive LP tokens proportional to your contribution
- **Remove Liquidity**: Burn LP tokens to withdraw your share of both tokens
- **Swap Tokens**: Exchange Token A for Token B (or vice versa) with 0.30% fee
- **Timeline View**: See every state transition in a detailed table
- **Price Chart**: Visualize how the spot price changes over time
- **Math Explainer**: Collapsible section explaining all AMM formulas

## How to Run Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Deploy to Vercel

1. Push your code to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and sign in
3. Click "New Project" and import your repository
4. Vercel will auto-detect Next.js - no configuration needed
5. Click "Deploy"

That's it! Vercel handles everything automatically.

## How to Explain to a Client in 20 Seconds

> "This simulator shows how Uniswap liquidity pools work. Liquidity providers deposit two tokens in equal value - the ratio sets the initial price. The pool maintains a mathematical rule: x times y equals a constant (k). When someone swaps tokens, they trade along this curve, and the price automatically adjusts based on supply and demand. A small fee (0.30%) goes to liquidity providers as reward for their capital."

## What the Simulator Models

**Accurately modeled:**
- Constant product formula (x · y = k)
- Spot price calculation (reserveB / reserveA)
- LP token minting on initial deposit: √(amountA × amountB)
- LP token minting on add liquidity: min-based proportional calculation
- LP token burning on remove liquidity: proportional share of both assets
- Swap execution with 0.30% fee
- Fee accrual that increases k over time
- Deterministic replay of action timeline
- **Impermanent Loss**: Explicitly calculated using IL = 2√(price_ratio) / (1 + price_ratio) - 1

## What the Simulator Ignores

**Not modeled (for simplicity):**
- Gas costs and blockchain transaction fees
- Minimum liquidity lock (Uniswap locks 1000 wei forever)
- Slippage protection / max price impact
- Multi-hop routing through multiple pools
- Flash swaps
- Real blockchain state or wallet connection
- Price oracles (TWAP)
- Different fee tiers (only 0.30%)

## Technical Details

### Math Precision

All calculations use [Decimal.js](https://mikemcl.github.io/decimal.js/) with:
- 36 decimal places internal precision
- ROUND_DOWN rounding (matches typical on-chain behavior)
- Display formatted to 18 decimals (Ethereum standard)

### Key Formulas

```
Constant Product:     x · y = k
Spot Price:          price(A in B) = reserveB / reserveA
Swap Output:         out = (inWithFee × reserveOut) / (reserveIn + inWithFee)
Fee Deduction:       inWithFee = amountIn × (1 - 0.003)
Initial LP Mint:     LP = √(amountA × amountB)
Add Liquidity LP:    LP = min(amountA × totalLP / reserveA, amountB × totalLP / reserveB)
Remove Liquidity:    outA = burnLP × reserveA / totalLP
Impermanent Loss:    IL = 2 × √(price_ratio) / (1 + price_ratio) - 1
                     where price_ratio = current_price / initial_price
```

### Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Main page with state management
│   └── globals.css         # Tailwind styles
├── components/
│   ├── ActionBuilder.tsx   # Form to create actions
│   ├── ActionList.tsx      # List of pending actions
│   ├── CurrentStats.tsx    # Live prices and impermanent loss display
│   ├── InitialPoolForm.tsx # Set initial reserves
│   ├── MathExplainer.tsx   # Formula explanations
│   ├── PriceChart.tsx      # Recharts line chart
│   └── StateTable.tsx      # State transition table
├── lib/
│   ├── pool-math.ts        # All AMM math (heavily commented)
│   ├── state-engine.ts     # Timeline computation
│   └── types.ts            # TypeScript interfaces
```

## License

MIT
