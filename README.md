# Donation Stream Watcher

A real-time **Stellar Testnet** payment listener built on Horizon Server-Sent Events (SSE). Tracks incoming donations with persistent paging cursors, fetches transaction memos, forwards alerts to webhooks, and reconnects automatically with exponential backoff.

## Features
- Streams live incoming payments using Horizon SSE
- Persists the latest `paging_token` in `cursor.txt` so restarts resume without missing or replaying payments
- Fetches the parent transaction to attach donor memo messages to each alert
- Optionally forwards JSON donation alerts to `WEBHOOK_URL`
- Automatically reconnects on stream errors with exponential backoff (up to 60s)

## Project Structure
- `watcher.js` — SSE stream listener, memo resolver, cursor store, and webhook forwarder
- `package.json` — Project dependencies

## Setup & Run
```powershell
npm install
$env:DONATION_ADDRESS="G..."
# Optional:
$env:WEBHOOK_URL="https://example.com/webhook"
node watcher.js
```

## Network
- **Horizon:** `https://horizon-testnet.stellar.org`
