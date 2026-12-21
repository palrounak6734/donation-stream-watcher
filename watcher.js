const StellarSdk = require('@stellar/stellar-sdk');

const TARGET_ACCOUNT = process.env.DONATION_ADDRESS;
const horizon = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

if (!TARGET_ACCOUNT) {
  console.log('Set DONATION_ADDRESS=G... env var to start watching.');
  process.exit(0);
}

console.log('Listening for incoming payments to:', TARGET_ACCOUNT);

// TODO(1): Save and load paging_token cursor so restarts do not replay old donations or miss new ones
const closeStream = horizon.payments()
  .forAccount(TARGET_ACCOUNT)
  .cursor('now')
  .stream({
    onmessage(payment) {
      if (payment.type === 'payment' && payment.to === TARGET_ACCOUNT) {
        console.log(`[DONATION] ${payment.amount} ${payment.asset_code || 'XLM'} from ${payment.from}`);
        // TODO(2): Fetch the parent transaction to display its memo/message
        // TODO(3): Forward alert to a webhook (Discord/Telegram/local HTTP endpoint)
      }
    },
    onerror(err) {
      console.error('Stream error:', err);
      // TODO(4): Implement exponential backoff reconnect logic
    }
  });

process.on('SIGINT', () => {
  closeStream();
  process.exit(0);
});
