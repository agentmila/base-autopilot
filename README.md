# Base Autopilot

Mobile-first Base App prototype for automated DeFi actions: DCA, buy-the-dip, idle USDC parking, and copy-wallet presets.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Built-in Base App readiness

- Next.js App Router
- Wagmi + Viem
- Base Account connector
- Base mainnet + Base Sepolia config
- Mobile-first UI for the Base App in-app browser

## Next production steps

1. Wire strategy creation to backend persistence.
2. Add SIWE auth with server-side nonce validation.
3. Add execution engine/keeper for DCA and dip triggers.
4. Add swaps via 0x/Uniswap/Aerodrome routing.
5. Register metadata on Base.dev and attach Builder Code attribution.
