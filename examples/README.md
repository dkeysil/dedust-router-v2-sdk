# DeDust Router v2 SDK Examples

This directory contains practical examples showing how to use the DeDust Router v2 SDK with the TON blockchain.

## Examples Overview

### 1. `simple-quote.ts` - Basic Quote Fetching
A simple example that demonstrates how to:
- Get swap quotes without sending transactions
- Compare different token pairs
- Understand quote response data

**Use this example to**: Test the API, understand pricing, and explore available trading pairs without spending TON.

### 2. `e2e-swap.ts` - Complete Swap Process
A comprehensive end-to-end example that demonstrates:
- Importing wallet from seed phrase
- Getting swap quotes
- Building swap transactions
- Sending transactions to the blockchain
- Waiting for transaction confirmation

**Use this example to**: Perform actual swaps on the TON mainnet.

## Prerequisites

### Required Dependencies

```bash
npm install @ton/ton @ton/crypto
```

### Wallet Requirements

For the e2e swap example, you'll need:
1. A TON wallet with sufficient balance
2. The wallet's seed phrase (12 or 24 words)

⚠️ **Security Warning**: Never share your real seed phrase! The examples use placeholder seed phrases for demonstration.

## Quick Start

### 1. Setup

```bash
cd examples
npm install
```

### 2. Run Quote Example (Safe - No Transactions)

```bash
npm run quote
# or
ts-node simple-quote.ts
```

This will fetch quotes for different token pairs without sending any transactions.

### 3. Run E2E Swap Example (Requires Real Wallet)

⚠️ **Warning**: This will send real transactions on mainnet!

1. Edit `e2e-swap.ts` and replace the example seed phrase with your real one:

```typescript
const EXAMPLE_SEED_PHRASE = [
  'your', 'real', 'seed', 'phrase', 'words', 'here',
  // ... continue with your actual seed phrase
];
```

2. Configure your swap parameters:

```typescript
const swapConfig: SwapConfig = {
  seedPhrase: EXAMPLE_SEED_PHRASE,
  fromToken: 'native', // TON
  toToken: 'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE', // Target token
  amount: '0.1', // Amount to swap (start small!)
  fromDecimals: 9,
  toDecimals: 9,
  slippagePercent: 1, // 1% slippage
};
```

3. Run the example:

```bash
npm run swap
# or
ts-node e2e-swap.ts
```

## Example Walkthrough

### Simple Quote Example Output

```
🔍 Getting DeDust swap quote...

✅ Quote received:
  Swap possible: true
  Input amount: 1 TON
  Expected output: 45.123456789 SCALE
  Improvement over direct swap: 1.234567890 SCALE
  Number of routes: 2

📊 Route details:
  Route 1 (60.0% of input):
    Step 1: TON → USDT
      Protocol: DeDust
      Pool: EQD1vKs1_G...
    Step 2: USDT → SCALE
      Protocol: STON.fi v2
      Pool: EQReferral...
      
💰 Estimated network fee: 0.015 TON
```

### E2E Swap Example Output

```
🚀 Starting DeDust swap process...

🔐 Initializing wallet from seed phrase...
✅ Wallet initialized: EQD1vKs1_Gs8pJXBqR5Vf5ZbXJf3_oGV8LVdxPJ-hRgZ5q8t
💰 Wallet balance: 10.5 TON

📊 Getting swap quote...
Quote request: { from: 'TON', to: 'EQBlqsm144...', amount: '1.0', slippage: '1%' }
✅ Quote received:
  Input: 1 TON
  Output: 45.123456789 tokens
  Improvement: 1.234567890 tokens
  Routes: 2

🔧 Building swap transaction...
✅ Swap transaction built with 1 transaction(s)

📤 Sending swap transaction to blockchain...
Current seqno: 42
Prepared 1 message(s) for transaction
🚀 Sending transaction...
✅ Transaction sent successfully!
⏳ Waiting for transaction confirmation...
✅ Transaction confirmed!

🎉 Swap completed successfully!
💰 Final wallet balance: 9.485 TON
```

## Configuration Options

### Swap Configuration

```typescript
interface SwapConfig {
  // Wallet
  seedPhrase: string[];        // Your wallet seed phrase
  
  // Swap parameters
  fromToken: string;           // 'native' for TON or jetton address
  toToken: string;             // Target jetton address
  amount: string;              // Amount in human-readable format
  fromDecimals: number;        // Source token decimals
  toDecimals: number;          // Target token decimals
  slippagePercent: number;     // Slippage tolerance (1-5% recommended)
  
  // Network (optional)
  endpoint?: string;           // Custom TON API endpoint
  apiKey?: string;            // TON API key
}
```

### Common Token Addresses

```typescript
const TOKENS = {
  TON: 'native',
  USDT: 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs',
  SCALE: 'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE',
  // Add more tokens as needed
};
```

## Safety Tips

### For Testing
1. **Start with quote-only examples** to understand the API
2. **Use small amounts** for your first real swaps
3. **Test on testnet first** if available
4. **Double-check token addresses** before swapping

### Security Best Practices
1. **Never commit seed phrases** to version control
2. **Use environment variables** for sensitive data
3. **Validate all inputs** before processing
4. **Keep backups** of your wallet seed phrase
5. **Monitor gas fees** and slippage settings

## Error Handling

Common errors and solutions:

### "Invalid seed phrase"
- Check that your seed phrase has the correct number of words (12 or 24)
- Ensure words are spelled correctly
- Verify the seed phrase works in other TON wallets

### "Wallet has no TON balance"
- Fund your wallet with TON before attempting swaps
- Ensure you have enough TON for both the swap and network fees

### "Swap not possible"
- Try increasing slippage tolerance
- Check if the token pair is supported
- Verify token addresses are correct
- Try different max_splits/max_length values

### "Transaction timeout"
- Network congestion may cause delays
- Check the blockchain explorer for transaction status
- Consider increasing the timeout value

## Advanced Usage

### Custom Protocol Selection

```typescript
const quote = await client.getQuote({
  // ... other parameters
  protocols: ['dedust', 'stonfi_v2'], // Only use specific protocols
  exclude_protocols: ['stonfi_v1'],   // Exclude certain protocols
});
```

### Volatility Protection

```typescript
const quote = await client.getQuote({
  // ... other parameters
  exclude_volatile_pools: true,
  volatility_bps_to_exclude: 500,      // Exclude pools with >5% volatility
  volatility_period_to_exclude: '5m',   // In the last 5 minutes
});
```

### Pool Quality Filtering

```typescript
const quote = await client.getQuote({
  // ... other parameters
  only_verified_pools: true,
  min_pool_usd_tvl: '10000',           // Minimum $10k TVL
  min_economy_bps: 50,                 // Minimum 0.5% improvement over direct swap
});
```

## Troubleshooting

### Build Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Rebuild TypeScript
npm run build
```

### Runtime Issues
- Check your TON API endpoint is accessible
- Verify your wallet has sufficient balance
- Ensure token addresses are valid
- Review slippage and timeout settings

## Support

- **SDK Issues**: Open an issue in the DeDust Router v2 SDK repository
- **TON Blockchain**: Check [TON documentation](https://ton.org/docs)
- **DeDust Protocol**: Visit [DeDust documentation](https://docs.dedust.io)

## Contributing

Feel free to submit additional examples or improvements to existing ones!

1. Fork the repository
2. Create your example
3. Add documentation
4. Submit a pull request