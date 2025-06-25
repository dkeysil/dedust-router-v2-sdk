import { LargeInteger, SwapMode, ProtocolSlug, VolatilityPeriod } from './types';

export class DedustUtils {
  static isValidTONAddress(address: string): boolean {
    if (typeof address !== 'string') {
      return false;
    }
    
    if (address === 'native') {
      return true;
    }
    
    if (address === '') {
      return false; // Empty string is not a valid address
    }
    
    const tonAddressRegex = /^[0-9a-fA-F]{48}$|^EQ[0-9a-zA-Z_-]{46}$/;
    return tonAddressRegex.test(address);
  }

  static formatAmount(amount: string | number | bigint, decimals: number = 9): string {
    const amountStr = amount.toString();
    
    if (amountStr === '0') {
      return '0';
    }
    
    if (amountStr.length <= decimals) {
      return '0.' + '0'.repeat(decimals - amountStr.length) + amountStr;
    }
    
    const integerPart = amountStr.slice(0, amountStr.length - decimals);
    const decimalPart = amountStr.slice(amountStr.length - decimals);
    const trimmedDecimal = decimalPart.replace(/0+$/, '');
    
    if (trimmedDecimal === '') {
      return integerPart;
    }
    
    return integerPart + '.' + trimmedDecimal;
  }

  static parseAmount(amount: string, decimals: number = 9): LargeInteger {
    if (!amount || typeof amount !== 'string') {
      throw new Error('Amount must be a non-empty string');
    }

    const parts = amount.split('.');
    if (parts.length > 2) {
      throw new Error('Invalid amount format');
    }

    const integerPart = parts[0] || '0';
    const decimalPart = (parts[1] || '').padEnd(decimals, '0').slice(0, decimals);
    
    const result = integerPart + decimalPart;
    return result.replace(/^0+/, '') || '0';
  }

  static isValidSwapMode(mode: string): mode is SwapMode {
    return mode === 'exact_in' || mode === 'exact_out';
  }

  static isValidProtocol(protocol: string): protocol is ProtocolSlug {
    return ['dedust', 'stonfi_v1', 'stonfi_v2'].includes(protocol);
  }

  static isValidVolatilityPeriod(period: string): period is VolatilityPeriod {
    return ['1m', '5m', '15m'].includes(period);
  }

  static validateSlippageBps(slippage: number): void {
    if (!Number.isInteger(slippage) || slippage < 0 || slippage > 10000) {
      throw new Error('Slippage must be an integer between 0 and 10000 basis points');
    }
  }

  static validateMaxSplits(maxSplits: number): void {
    if (!Number.isInteger(maxSplits) || maxSplits < 1 || maxSplits > 20) {
      throw new Error('Max splits must be an integer between 1 and 20');
    }
  }

  static validateMaxLength(maxLength: number): void {
    if (!Number.isInteger(maxLength) || maxLength < 1 || maxLength > 3) {
      throw new Error('Max length must be an integer between 1 and 3');
    }
  }

  static validateReferralFee(fee: number): void {
    if (!Number.isInteger(fee) || fee < 0 || fee > 100) {
      throw new Error('Referral fee must be an integer between 0 and 100 basis points');
    }
  }

  static bpsToPercent(bps: number): number {
    return bps / 100;
  }

  static percentToBps(percent: number): number {
    return Math.round(percent * 100);
  }

  static calculateSlippageAmount(amount: LargeInteger, slippageBps: number, isMinimum: boolean = true): LargeInteger {
    const amountBigInt = BigInt(amount);
    const slippageMultiplier = BigInt(isMinimum ? 10000 - slippageBps : 10000 + slippageBps);
    const result = (amountBigInt * slippageMultiplier) / BigInt(10000);
    return result.toString();
  }

  static estimateNetworkFee(steps: number): LargeInteger {
    const baseGas = BigInt('10000000');
    const gasPerStep = BigInt('5000000');
    return (baseGas + gasPerStep * BigInt(steps)).toString();
  }

  static compareAmounts(amount1: LargeInteger, amount2: LargeInteger): number {
    const a1 = BigInt(amount1);
    const a2 = BigInt(amount2);
    
    if (a1 > a2) return 1;
    if (a1 < a2) return -1;
    return 0;
  }

  static addAmounts(...amounts: LargeInteger[]): LargeInteger {
    return amounts.reduce((sum, amount) => (BigInt(sum) + BigInt(amount)).toString(), '0');
  }

  static subtractAmounts(amount1: LargeInteger, amount2: LargeInteger): LargeInteger {
    const result = BigInt(amount1) - BigInt(amount2);
    if (result < 0) {
      throw new Error('Cannot subtract larger amount from smaller amount');
    }
    return result.toString();
  }
}