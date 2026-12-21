# 09. Donation Stream Watcher

> **Status:** Incomplete / Starter Project (Intentional TODOs for developers to complete)  
> **Network:** Stellar Testnet (`https://horizon-testnet.stellar.org`)  
> **Faucet:** `https://friendbot.stellar.org?addr=<PUBLIC_KEY>`

## Overview
Streams live incoming payments on Stellar Testnet using Horizon Server-Sent Events (SSE) for creator/charity donation alerts.

## Project Structure
- `watcher.js`
- `package.json`

## Setup & Run
```bash
npm install
DONATION_ADDRESS=G... node watcher.js
```

## Incomplete Parts / Known Issues (Developer Tasks)
Please inspect the codebase and resolve the following items to complete this project:

1. **Persist paging cursor** — `watcher.js`
   - Save `payment.paging_token` to disk and pass it to `.cursor(...)` on startup.
2. **Fetch transaction memo** — `watcher.js`
   - Load the parent transaction via `payment.transaction()` to display donor notes.
3. **Add webhook notification** — `watcher.js`
   - POST formatted donation alerts to a configurable `WEBHOOK_URL`.
4. **Add reconnect backoff** — `watcher.js`
   - Gracefully recover when the Horizon SSE stream drops.

## Optional Stretch Goals
- Broadcast alerts over WebSocket to a live OBS overlay HTML page
