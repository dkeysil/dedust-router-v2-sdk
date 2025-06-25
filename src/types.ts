/**
 * TypeScript types generated from OpenAPI schema
 * DeDust Router v2 API Types
 */

export type LargeInteger = string;

export interface DisplayAsset {
  address?: string;
  name?: string;
  symbol?: string;
  description?: string;
  image?: string;
  decimals?: number;
  aliased?: boolean;
  included?: boolean;
  protocol?: string;
}

export type SwapMode = 'exact_in' | 'exact_out';

export type ProtocolSlug = 'dedust' | 'stonfi_v1' | 'stonfi_v2';

export type VolatilityPeriod = '1m' | '5m' | '15m';

export interface QuoteRequest {
  in_minter: string;
  out_minter: string;
  amount: LargeInteger;
  swap_mode: SwapMode;
  slippage_bps: number;
  protocols?: ProtocolSlug[];
  exclude_protocols?: string[];
  only_verified_pools?: boolean;
  max_splits: number;
  max_length: number;
  min_pool_usd_tvl?: LargeInteger;
  min_economy_bps?: number;
  exclude_volatile_pools?: boolean;
  volatility_bps_to_exclude?: number;
  volatility_period_to_exclude?: VolatilityPeriod;
}

export interface StonfiExtraDetails {
  router?: string;
  from_router_wallet?: string;
  to_router_wallet?: string;
}

export interface Step {
  pool_address?: string;
  is_stable?: boolean;
  in_minter?: string;
  out_minter?: string;
  in_amount?: LargeInteger;
  out_amount?: LargeInteger;
  network_fee?: LargeInteger;
  protocol_slug?: string;
  stonfi_extra_details?: StonfiExtraDetails;
}

export interface SwapData {
  slippage_bps?: number;
  routes?: Step[][];
}

export interface DisplayProtocol {
  name?: string;
  slug?: string;
  image?: string;
  website?: string;
}

export interface DisplayStep {
  pool_address?: string;
  in_minter?: DisplayAsset;
  out_minter?: DisplayAsset;
  in_amount?: LargeInteger;
  out_amount?: LargeInteger;
  network_fee?: LargeInteger;
  protocol?: DisplayProtocol;
  volatility_1m?: number;
  volatility_5m?: number;
  volatility_10m?: number;
  volatility_15m?: number;
}

export interface DisplayRoute {
  in_percent?: number;
  network_fee?: LargeInteger;
  steps?: DisplayStep[];
}

export interface QuoteResponse {
  in_amount?: LargeInteger;
  out_amount?: LargeInteger;
  swap_data?: SwapData;
  display_data?: DisplayRoute[];
  improvement?: LargeInteger;
  swap_is_possible?: boolean;
}

export interface SwapRequest {
  sender_address: string;
  swap_data: SwapData;
  referral_address?: string;
  referral_fee?: number;
  jetton_wallet_state_init?: string;
  custom_payload?: string;
}

export interface Transaction {
  address: string;
  amount: LargeInteger;
  payload: string;
}

export interface SwapResponse {
  query_id: number;
  transactions: Transaction[];
}

export interface APIError {
  message: string;
  code?: number;
  details?: unknown;
}

export interface SDKConfig {
  baseURL?: string;
  timeout?: number;
  headers?: Record<string, string>;
}