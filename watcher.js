const fs = require('fs');
const path = require('path');
const StellarSdk = require('@stellar/stellar-sdk');

const TARGET_ACCOUNT = process.env.DONATION_ADDRESS;
const WEBHOOK_URL = process.env.WEBHOOK_URL || '';
const CURSOR_FILE = path.join(__dirname, 'cursor.txt');
const horizon = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

if (!TARGET_ACCOUNT) {
  console.log('Set DONATION_ADDRESS=G... env var to start watching.');
  process.exit(0);
}

function loadCursor() {
  if (fs.existsSync(CURSOR_FILE)) {
    const val = fs.readFileSync(CURSOR_FILE, 'utf8').trim();
    if (val) return val;
  }
  return 'now';
}

function saveCursor(token) {
  fs.writeFileSync(CURSOR_FILE, String(token));
}

async function sendWebhook(payload) {
  if (!WEBHOOK_URL) return;
  try {
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.error('Webhook failed:', err.message);
  }
}

let closeStream = null;
let backoffMs = 2000;

function startStream() {
  const cursor = loadCursor();
  console.log(`Listening for incoming payments to ${TARGET_ACCOUNT} from cursor=${cursor}`);

  closeStream = horizon.payments()
    .forAccount(TARGET_ACCOUNT)
    .cursor(cursor)
    .stream({
      async onmessage(payment) {
        backoffMs = 2000;
        if (payment.paging_token) saveCursor(payment.paging_token);

        if (payment.type === 'payment' && payment.to === TARGET_ACCOUNT) {
          let memo = '';
          try {
            const tx = await payment.transaction();
            memo = tx.memo || '';
          } catch {}

          const alert = {
            amount: payment.amount,
            asset: payment.asset_code || 'XLM',
            from: payment.from,
            memo,
            txHash: payment.transaction_hash,
            createdAt: payment.created_at
          };
          console.log('[DONATION]', JSON.stringify(alert));
          await sendWebhook(alert);
        }
      },
      onerror(err) {
        console.error('Stream error, reconnecting in', backoffMs, 'ms:', err?.message || err);
        if (closeStream) closeStream();
        setTimeout(startStream, backoffMs);
        backoffMs = Math.min(backoffMs * 2, 60000);
      }
    });
}

startStream();
process.on('SIGINT', () => {
  if (closeStream) closeStream();
  process.exit(0);
});
