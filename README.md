# DeDust Router v2 SDK

A TypeScript SDK for interacting with the DeDust Router v2 API - Advanced routing technology for the TON blockchain mainnet that aggregates liquidity across multiple pools and DeFi protocols.

## Features

- 🚀 **Full TypeScript Support** - Complete type definitions for all API endpoints
- 🔧 **Easy Integration** - Simple and intuitive API for web applications
- 🛡️ **Error Handling** - Comprehensive error handling with detailed error messages
- 🔄 **Auto Retry** - Built-in request timeout and error recovery
- 📊 **Utility Functions** - Helper functions for amount formatting, validation, and calculations
- 🎯 **Lightweight** - Minimal dependencies, optimized for web usage

## Installation

```bash
npm install dedust-router-v2-sdk
```

## Quick Start

```typescript
import { DedustRouterV2Client } from 'dedust-router-v2-sdk';

// Initialize the client
const client = new DedustRouterV2Client({
  timeout: 30000, // optional, 30s timeout by default
});

// Get a quote for swapping TON to SCALE
const quote = await client.getQuote({
  in_minter: 'native', // TON
  out_minter: 'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE', // SCALE token
  amount: '1000000000', // 1 TON (in nanotons)
  swap_mode: 'exact_in',
  slippage_bps: 100, // 1% slippage
  max_splits: 4,
  max_length: 3,
});

console.log('Quote:', quote);

// Build swap transaction
const swap = await client.buildSwap({
  sender_address: 'EQ...', // Your wallet address
  swap_data: quote.swap_data!,
});

console.log('Swap transactions:', swap.transactions);
```

## API Reference

### DedustRouterV2Client

The main client class for interacting with the DeDust Router v2 API.

#### Constructor

```typescript
new DedustRouterV2Client(config?: SDKConfig)
```

**Parameters:**
- `config` (optional): Configuration object
  - `baseURL?: string` - API base URL (default: https://api-mainnet.dedust.io/v1/router)
  - `timeout?: number` - Request timeout in milliseconds (default: 30000)
  - `headers?: Record<string, string>` - Additional headers

#### Methods

##### `getQuote(request: QuoteRequest): Promise<QuoteResponse>`

Get a quote for swapping between two assets.

**Parameters:**
- `request: QuoteRequest` - Quote request parameters

**Returns:** Promise resolving to quote response with swap data and display information.

##### `buildSwap(request: SwapRequest): Promise<SwapResponse>`

Build swap transactions in TON Connect format.

**Parameters:**
- `request: SwapRequest` - Swap request with sender address and swap data

**Returns:** Promise resolving to swap response with transaction list.

### DedustUtils

Utility class with helper functions for working with DeDust Router v2.

#### Static Methods

##### `isValidTONAddress(address: string): boolean`

Validate TON blockchain address format.

##### `formatAmount(amount: string | number | bigint, decimals: number): string`

Format amount from smallest units to human-readable format.

##### `parseAmount(amount: string, decimals: number): LargeInteger`

Parse human-readable amount to smallest units.

##### `validateSlippageBps(slippage: number): void`

Validate slippage value (0-10000 basis points).

##### `calculateSlippageAmount(amount: LargeInteger, slippageBps: number, isMinimum: boolean): LargeInteger`

Calculate minimum/maximum amount considering slippage.

## Types

### Core Types

```typescript
export interface QuoteRequest {
  in_minter: string;           // Input token minter address
  out_minter: string;          // Output token minter address  
  amount: LargeInteger;        // Amount to swap
  swap_mode: SwapMode;         // 'exact_in' | 'exact_out'
  slippage_bps: number;        // Slippage in basis points
  max_splits: number;          // Max parallel routes (1-20)
  max_length: number;          // Max swaps per route (1-3)
  protocols?: ProtocolSlug[];  // Protocols to include
  only_verified_pools?: boolean; // Use only verified pools
  // ... additional optional parameters
}

export interface QuoteResponse {
  in_amount?: LargeInteger;    // Final input amount
  out_amount?: LargeInteger;   // Expected output amount
  swap_data?: SwapData;        // Swap execution data
  display_data?: DisplayRoute[]; // UI display data
  improvement?: LargeInteger;  // Improvement over direct swap
  swap_is_possible?: boolean;  // Whether swap is possible
}

export interface SwapRequest {
  sender_address: string;      // Sender wallet address
  swap_data: SwapData;         // Swap data from quote
  referral_address?: string;   // Optional referral address
  referral_fee?: number;       // Referral fee in BPS (0-100)
}

export interface SwapResponse {
  query_id: number;            // Unique query identifier
  transactions: Transaction[]; // List of transactions to execute
}
```

## Examples

### Basic Token Swap Quote

```typescript
import { DedustRouterV2Client, DedustUtils } from 'dedust-router-v2-sdk';

const client = new DedustRouterV2Client();

// Get quote for swapping 10 TON to USDT
const quote = await client.getQuote({
  in_minter: 'native',
  out_minter: 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs', // USDT
  amount: DedustUtils.parseAmount('10.0', 9), // 10 TON
  swap_mode: 'exact_in',
  slippage_bps: 50, // 0.5% slippage
  max_splits: 2,
  max_length: 2,
});

if (quote.swap_is_possible) {
  console.log(`Swapping ${DedustUtils.formatAmount(quote.in_amount!, 9)} TON`);
  console.log(`Expected output: ${DedustUtils.formatAmount(quote.out_amount!, 6)} USDT`);
  console.log(`Improvement: ${DedustUtils.formatAmount(quote.improvement!, 6)} USDT`);
}
```

### Advanced Quote with Protocol Selection

```typescript
const quote = await client.getQuote({
  in_minter: 'native',
  out_minter: 'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE',
  amount: '5000000000', // 5 TON
  swap_mode: 'exact_in',
  slippage_bps: 100,
  max_splits: 4,
  max_length: 3,
  protocols: ['dedust', 'stonfi_v2'], // Only use specific protocols
  only_verified_pools: true,
  min_pool_usd_tvl: '10000', // Minimum $10k TVL
  exclude_volatile_pools: true,
  volatility_bps_to_exclude: 500, // Exclude pools with >5% volatility
  volatility_period_to_exclude: '5m',
});
```

### Building and Executing Swap

```typescript
const senderAddress = 'EQ...'; // Your wallet address

// Get quote first
const quote = await client.getQuote({
  in_minter: 'native',
  out_minter: 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs',
  amount: '1000000000',
  swap_mode: 'exact_in',
  slippage_bps: 100,
  max_splits: 2,
  max_length: 2,
});

if (quote.swap_data) {
  // Build swap transactions
  const swap = await client.buildSwap({
    sender_address: senderAddress,
    swap_data: quote.swap_data,
    referral_address: 'EQ...', // Optional referral
    referral_fee: 50, // 0.5% referral fee
  });

  // Execute transactions using TON Connect or wallet
  for (const tx of swap.transactions) {
    console.log('Transaction:', {
      to: tx.address,
      amount: tx.amount,
      payload: tx.payload,
    });
  }
}
```

## Error Handling

The SDK provides comprehensive error handling:

```typescript
try {
  const quote = await client.getQuote(request);
} catch (error) {
  if (error instanceof Error) {
    console.error('Quote failed:', error.message);
    
    // Handle specific error cases
    if (error.message.includes('timeout')) {
      console.log('Request timed out, try again');
    } else if (error.message.includes('400')) {
      console.log('Invalid request parameters');
    }
  }
}
```

## Configuration

### Custom Configuration

```typescript
// Default configuration (Mainnet)
const client = new DedustRouterV2Client();

// Custom base URL (if needed)
const customClient = new DedustRouterV2Client({
  baseURL: 'https://api-mainnet.dedust.io/v1/router'
});
```

### Custom Headers and Timeout

```typescript
const client = new DedustRouterV2Client({
  timeout: 60000, // 60 second timeout
  headers: {
    'User-Agent': 'MyApp/1.0.0',
    'X-API-Key': 'your-api-key', // if required
  }
});
```

## Best Practices

1. **Always validate addresses** before making requests
2. **Handle slippage carefully** - use appropriate slippage for market conditions
3. **Monitor gas fees** - check network_fee in responses
4. **Use reasonable max_splits** - higher values may not always be better
5. **Implement proper error handling** for production applications

## Contributing

Contributions are welcome! Please read the contributing guidelines and submit pull requests to the repository.

## License

MIT License - see LICENSE file for details.

## Examples

Check out the `/examples` directory for complete usage examples:

- **`simple-quote.ts`** - Get swap quotes without sending transactions (safe for testing)
- **`e2e-swap.ts`** - Complete end-to-end swap process with real wallet integration

```bash
cd examples
npm install
npm run quote  # Safe quote-only example
npm run swap   # Full swap example (requires real wallet)
```

See [examples/README.md](examples/README.md) for detailed documentation.

## Support

- GitHub Issues: Report bugs and request features
- Documentation: [API Documentation](https://docs.dedust.io)
- Community: Join the DeDust community for support and discussions
Last updated: 2026-04-21 (Darth v0.2.1 + worktree-clean fix smoke test)