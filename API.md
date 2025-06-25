# DeDust Router v2 API Documentation

## Overview

The DeDust Router v2 API provides advanced routing technology for the TON blockchain mainnet, aggregating liquidity across multiple pools and DeFi protocols to provide optimal swap rates.

**Base URL:** `https://api-mainnet.dedust.io/v1/router`

## Endpoints

### POST /quote

Get a quote for swapping between two assets.

**Request Body:**
```json
{
  "in_minter": "native",
  "out_minter": "EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE",
  "amount": "1000000000",
  "swap_mode": "exact_in",
  "slippage_bps": 100,
  "max_splits": 4,
  "max_length": 3,
  "protocols": ["dedust", "stonfi_v2"],
  "only_verified_pools": true,
  "min_pool_usd_tvl": "5000"
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `in_minter` | string | ✅ | Input token minter address ("native" for TON) |
| `out_minter` | string | ✅ | Output token minter address |
| `amount` | string | ✅ | Amount to swap (as string to avoid precision issues) |
| `swap_mode` | string | ✅ | "exact_in" or "exact_out" |
| `slippage_bps` | number | ✅ | Slippage in basis points (100 = 1%) |
| `max_splits` | number | ✅ | Maximum parallel routes (1-20) |
| `max_length` | number | ✅ | Maximum swaps per route (1-3) |
| `protocols` | string[] | ❌ | Protocols to include: ["dedust", "stonfi_v1", "stonfi_v2"] |
| `exclude_protocols` | string[] | ❌ | Protocols to exclude |
| `only_verified_pools` | boolean | ❌ | Use only verified pools (default: true) |
| `min_pool_usd_tvl` | string | ❌ | Minimum pool TVL in USD |
| `min_economy_bps` | number | ❌ | Minimum economy in BPS for routing |
| `exclude_volatile_pools` | boolean | ❌ | Exclude volatile pools |
| `volatility_bps_to_exclude` | number | ❌ | Volatility threshold in BPS |
| `volatility_period_to_exclude` | string | ❌ | Period: "1m", "5m", "15m" |

**Response:**
```json
{
  "in_amount": "1000000000",
  "out_amount": "45123456789",
  "swap_data": {
    "slippage_bps": 100,
    "routes": [
      [
        {
          "pool_address": "EQ...",
          "is_stable": false,
          "in_minter": "native",
          "out_minter": "EQ...",
          "in_amount": "500000000",
          "out_amount": "22561728394",
          "network_fee": "15000000",
          "protocol_slug": "dedust"
        }
      ]
    ]
  },
  "display_data": [
    {
      "in_percent": 50.0,
      "network_fee": "15000000",
      "steps": [
        {
          "pool_address": "EQ...",
          "in_minter": {
            "address": "native",
            "symbol": "TON",
            "name": "Toncoin",
            "decimals": 9,
            "image": "https://..."
          },
          "out_minter": {
            "address": "EQ...",
            "symbol": "SCALE",
            "name": "SCALE",
            "decimals": 9,
            "image": "https://..."
          },
          "in_amount": "500000000",
          "out_amount": "22561728394",
          "network_fee": "15000000",
          "protocol": {
            "name": "DeDust",
            "slug": "dedust",
            "image": "https://...",
            "website": "https://dedust.io"
          },
          "volatility_1m": 0.5,
          "volatility_5m": 1.2,
          "volatility_10m": 2.1,
          "volatility_15m": 3.4
        }
      ]
    }
  ],
  "improvement": "1234567890",
  "swap_is_possible": true
}
```

### POST /swap

Build swap messages in TON Connect format.

**Request Body:**
```json
{
  "sender_address": "EQD1vKs1_Gs8pJXBqR5Vf5ZbXJf3_oGV8LVdxPJ-hRgZ5q8t",
  "swap_data": {
    "slippage_bps": 100,
    "routes": [
      [
        {
          "pool_address": "EQ...",
          "is_stable": false,
          "in_minter": "native",
          "out_minter": "EQ...",
          "in_amount": "1000000000",
          "out_amount": "45123456789",
          "network_fee": "15000000",
          "protocol_slug": "dedust"
        }
      ]
    ]
  },
  "referral_address": "EQ...",
  "referral_fee": 50
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `sender_address` | string | ✅ | Sender's TON address |
| `swap_data` | object | ✅ | Swap data from /quote response |
| `referral_address` | string | ❌ | Referral address (STON.fi v2 only) |
| `referral_fee` | number | ❌ | Referral fee in BPS (0-100) |
| `jetton_wallet_state_init` | string | ❌ | State init for mintless jettons |
| `custom_payload` | string | ❌ | Custom payload for mintless jettons |

**Response:**
```json
{
  "query_id": 1699123456789,
  "transactions": [
    {
      "address": "EQD1vKs1_Gs8pJXBqR5Vf5ZbXJf3_oGV8LVdxPJ-hRgZ5q8t",
      "amount": "1015000000",
      "payload": "te6cckEBAQEAXwAAuA..."
    }
  ]
}
```

## Error Responses

All endpoints return appropriate HTTP status codes:

- `200`: Success
- `400`: Bad Request - Invalid parameters
- `500`: Internal Server Error

Error response format:
```json
{
  "error": "Invalid parameters",
  "message": "Detailed error description",
  "code": 400
}
```

## Data Types

### LargeInteger
String representation of large integers to avoid JavaScript precision issues.
```typescript
type LargeInteger = string; // "1000000000"
```

### SwapMode
```typescript
type SwapMode = "exact_in" | "exact_out";
```

### ProtocolSlug
```typescript
type ProtocolSlug = "dedust" | "stonfi_v1" | "stonfi_v2";
```

### VolatilityPeriod
```typescript
type VolatilityPeriod = "1m" | "5m" | "15m";
```

## Rate Limits

- Maximum 100 requests per minute per IP
- Maximum 1000 requests per hour per IP
- Burst limit: 10 requests per second

## Best Practices

### 1. Amount Handling
Always use strings for amounts to avoid precision loss:
```javascript
// ✅ Correct
"amount": "1000000000"

// ❌ Wrong - may lose precision
"amount": 1000000000
```

### 2. Address Validation
Validate TON addresses before making requests:
```javascript
// Native TON
"in_minter": "native"

// Jetton address
"out_minter": "EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE"
```

### 3. Slippage Configuration
Set appropriate slippage based on market conditions:
```javascript
// Conservative (1%)
"slippage_bps": 100

// Moderate (2.5%)
"slippage_bps": 250

// High volatility (5%)
"slippage_bps": 500
```

### 4. Route Optimization
Balance splits and length for optimal results:
```javascript
// For large amounts - more splits
"max_splits": 8,
"max_length": 3

// For small amounts - fewer splits
"max_splits": 2,
"max_length": 2
```

### 5. Protocol Selection
Choose protocols based on your requirements:
```javascript
// All protocols (default)
// "protocols": undefined

// DeFi protocols only
"protocols": ["stonfi_v1", "stonfi_v2"]

// DeDust only
"protocols": ["dedust"]
```

## Examples

### Simple TON to USDT Swap
```bash
curl -X POST https://api-mainnet.dedust.io/v1/router/quote \
  -H "Content-Type: application/json" \
  -d '{
    "in_minter": "native",
    "out_minter": "EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs",
    "amount": "1000000000",
    "swap_mode": "exact_in",
    "slippage_bps": 100,
    "max_splits": 2,
    "max_length": 2
  }'
```

### Advanced Routing with Constraints
```bash
curl -X POST https://api-mainnet.dedust.io/v1/router/quote \
  -H "Content-Type: application/json" \
  -d '{
    "in_minter": "native",
    "out_minter": "EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE",
    "amount": "5000000000",
    "swap_mode": "exact_in",
    "slippage_bps": 50,
    "max_splits": 4,
    "max_length": 3,
    "protocols": ["dedust", "stonfi_v2"],
    "only_verified_pools": true,
    "min_pool_usd_tvl": "10000",
    "exclude_volatile_pools": true,
    "volatility_bps_to_exclude": 300,
    "volatility_period_to_exclude": "5m"
  }'
```

### Building Swap Transaction
```bash
curl -X POST https://api-mainnet.dedust.io/v1/router/swap \
  -H "Content-Type: application/json" \
  -d '{
    "sender_address": "EQD1vKs1_Gs8pJXBqR5Vf5ZbXJf3_oGV8LVdxPJ-hRgZ5q8t",
    "swap_data": {
      "slippage_bps": 100,
      "routes": [[{
        "pool_address": "EQ...",
        "is_stable": false,
        "in_minter": "native",
        "out_minter": "EQ...",
        "in_amount": "1000000000",
        "out_amount": "45123456789",
        "network_fee": "15000000",
        "protocol_slug": "dedust"
      }]]
    },
    "referral_address": "EQReferralAddress...",
    "referral_fee": 25
  }'
```