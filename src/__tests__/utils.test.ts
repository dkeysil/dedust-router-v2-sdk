import { DedustUtils } from '../utils';

describe('DedustUtils', () => {
  describe('isValidTONAddress', () => {
    it('should validate native TON address', () => {
      expect(DedustUtils.isValidTONAddress('native')).toBe(true);
      expect(DedustUtils.isValidTONAddress('')).toBe(false); // Empty string is not valid
    });

    it('should validate proper TON addresses', () => {
      expect(DedustUtils.isValidTONAddress('EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE')).toBe(true);
    });

    it('should reject invalid addresses', () => {
      expect(DedustUtils.isValidTONAddress('invalid')).toBe(false);
      expect(DedustUtils.isValidTONAddress('EQ')).toBe(false);
    });
  });

  describe('formatAmount', () => {
    it('should format amounts correctly', () => {
      expect(DedustUtils.formatAmount('1000000000', 9)).toBe('1');
      expect(DedustUtils.formatAmount('1500000000', 9)).toBe('1.5');
      expect(DedustUtils.formatAmount('123456789', 9)).toBe('0.123456789');
    });

    it('should handle edge cases', () => {
      expect(DedustUtils.formatAmount('0', 9)).toBe('0');
      expect(DedustUtils.formatAmount('1', 9)).toBe('0.000000001');
    });
  });

  describe('parseAmount', () => {
    it('should parse amounts correctly', () => {
      expect(DedustUtils.parseAmount('1.0', 9)).toBe('1000000000');
      expect(DedustUtils.parseAmount('1.5', 9)).toBe('1500000000');
      expect(DedustUtils.parseAmount('0.123456789', 9)).toBe('123456789');
    });

    it('should handle integer amounts', () => {
      expect(DedustUtils.parseAmount('10', 9)).toBe('10000000000');
      expect(DedustUtils.parseAmount('0', 9)).toBe('0');
    });

    it('should throw on invalid amounts', () => {
      expect(() => DedustUtils.parseAmount('', 9)).toThrow();
      expect(() => DedustUtils.parseAmount('1.2.3', 9)).toThrow();
    });
  });

  describe('validation methods', () => {
    it('should validate swap modes', () => {
      expect(DedustUtils.isValidSwapMode('exact_in')).toBe(true);
      expect(DedustUtils.isValidSwapMode('exact_out')).toBe(true);
      expect(DedustUtils.isValidSwapMode('invalid')).toBe(false);
    });

    it('should validate protocols', () => {
      expect(DedustUtils.isValidProtocol('dedust')).toBe(true);
      expect(DedustUtils.isValidProtocol('stonfi_v1')).toBe(true);
      expect(DedustUtils.isValidProtocol('stonfi_v2')).toBe(true);
      expect(DedustUtils.isValidProtocol('invalid')).toBe(false);
    });

    it('should validate slippage', () => {
      expect(() => DedustUtils.validateSlippageBps(100)).not.toThrow();
      expect(() => DedustUtils.validateSlippageBps(0)).not.toThrow();
      expect(() => DedustUtils.validateSlippageBps(10000)).not.toThrow();
      expect(() => DedustUtils.validateSlippageBps(-1)).toThrow();
      expect(() => DedustUtils.validateSlippageBps(10001)).toThrow();
      expect(() => DedustUtils.validateSlippageBps(1.5)).toThrow();
    });
  });

  describe('amount calculations', () => {
    it('should calculate slippage amounts', () => {
      const amount = '1000000000';
      const slippage = 100; // 1%
      
      const minimum = DedustUtils.calculateSlippageAmount(amount, slippage, true);
      const maximum = DedustUtils.calculateSlippageAmount(amount, slippage, false);
      
      expect(minimum).toBe('990000000'); // 99% of original
      expect(maximum).toBe('1010000000'); // 101% of original
    });

    it('should compare amounts', () => {
      expect(DedustUtils.compareAmounts('1000', '500')).toBe(1);
      expect(DedustUtils.compareAmounts('500', '1000')).toBe(-1);
      expect(DedustUtils.compareAmounts('1000', '1000')).toBe(0);
    });

    it('should add amounts', () => {
      expect(DedustUtils.addAmounts('1000', '500', '250')).toBe('1750');
      expect(DedustUtils.addAmounts('0', '1000')).toBe('1000');
    });

    it('should subtract amounts', () => {
      expect(DedustUtils.subtractAmounts('1000', '300')).toBe('700');
      expect(() => DedustUtils.subtractAmounts('300', '1000')).toThrow();
    });
  });

  describe('utility conversions', () => {
    it('should convert BPS to percent', () => {
      expect(DedustUtils.bpsToPercent(100)).toBe(1);
      expect(DedustUtils.bpsToPercent(250)).toBe(2.5);
      expect(DedustUtils.bpsToPercent(10000)).toBe(100);
    });

    it('should convert percent to BPS', () => {
      expect(DedustUtils.percentToBps(1)).toBe(100);
      expect(DedustUtils.percentToBps(2.5)).toBe(250);
      expect(DedustUtils.percentToBps(100)).toBe(10000);
    });
  });
});