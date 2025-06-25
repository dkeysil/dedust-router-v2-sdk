import {
  TonClient,
  WalletContractV4,
  internal,
  fromNano,
  toNano,
  Cell,
  beginCell
} from '@ton/ton';
import { mnemonicToPrivateKey, mnemonicValidate } from '@ton/crypto';
import { DedustRouterV2Client, DedustUtils } from '../src';

/**
 * End-to-End example of using DeDust Router v2 SDK with TON blockchain
 * 
 * This example demonstrates:
 * 1. Importing wallet from seed phrase
 * 2. Getting swap quote from DeDust Router
 * 3. Building and sending swap transaction to TON blockchain
 */

// Create a retryable TON client wrapper
class RetryableTonClient {
  private client: TonClient;
  private maxRetries: number;
  private baseDelay: number;

  constructor(endpoint: string, params?: { apiKey?: string; timeout?: number; maxRetries?: number; baseDelay?: number }) {
    this.client = new TonClient({
      endpoint: endpoint,
      apiKey: params?.apiKey
    });
    this.maxRetries = params?.maxRetries || 3;
    this.baseDelay = params?.baseDelay || 1000;
  }

  private async retryWrapper<T>(operation: () => Promise<T>): Promise<T> {
    let lastError: any;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error: any) {
        lastError = error;

        // Check if it's a rate limit error (429) or temporary server error (5xx)
        const isRetryable = error?.response?.status === 429 ||
          (error?.response?.status >= 500 && error?.response?.status < 600) ||
          error?.code === 'ECONNRESET' ||
          error?.code === 'ETIMEDOUT' ||
          error?.message?.includes('Ratelimit exceed') ||
          error?.message?.includes('Too Many Requests');

        if (!isRetryable || attempt === this.maxRetries) {
          throw error;
        }

        // Exponential backoff with jitter
        const delay = this.baseDelay * Math.pow(2, attempt) + Math.random() * 1000;
        console.log(`⏳ Request failed (${error?.response?.status || error?.code || 'unknown'}), retrying in ${Math.round(delay)}ms... (attempt ${attempt + 1}/${this.maxRetries})`);

        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }

  // Wrap the open method to return a retryable contract
  open(contract: any) {
    const originalContract = this.client.open(contract);

    // Create a proxy that wraps async methods with retry logic
    const retryableContract = {} as any;

    // Copy all properties from the original contract
    Object.setPrototypeOf(retryableContract, Object.getPrototypeOf(originalContract));
    Object.getOwnPropertyNames(originalContract).forEach(prop => {
      const descriptor = Object.getOwnPropertyDescriptor(originalContract, prop);
      if (descriptor) {
        Object.defineProperty(retryableContract, prop, descriptor);
      }
    });

    // Override async methods with retry wrappers
    const methodsToWrap = ['getBalance', 'getSeqno', 'send', 'getAddress'];
    methodsToWrap.forEach(methodName => {
      if (originalContract[methodName] && typeof originalContract[methodName] === 'function') {
        retryableContract[methodName] = (...args: any[]) => {
          return this.retryWrapper(() => originalContract[methodName](...args));
        };
      }
    });

    return retryableContract;
  }
}


interface SwapConfig {
  // Wallet configuration
  seedPhrase: string[];

  // Swap parameters
  fromToken: string;        // 'native' for TON or jetton address
  toToken: string;          // jetton address
  amount: string;           // amount in human-readable format (e.g., "1.5")
  fromDecimals: number;     // decimals for from token
  toDecimals: number;       // decimals for to token
  slippagePercent: number;  // slippage in percent (e.g., 1 for 1%)

  // Network configuration
  endpoint?: string;        // TON API endpoint (optional)
  apiKey?: string;         // TON API key (optional)
}

class DedustSwapExample {
  private tonClient: RetryableTonClient;
  private dedustClient: DedustRouterV2Client;
  private wallet: any;
  private walletContract: any;

  constructor(config: SwapConfig) {
    // Initialize TON client with retry logic
    this.tonClient = new RetryableTonClient(
      config.endpoint || 'https://toncenter.com/api/v2/jsonRPC',
      {
        apiKey: config.apiKey,
        timeout: 30000,
        maxRetries: 3,
        baseDelay: 1000
      }
    );

    // Initialize DeDust client
    this.dedustClient = new DedustRouterV2Client();
  }

  async initializeWallet(seedPhrase: string[]): Promise<void> {
    console.log('🔐 Initializing wallet from seed phrase...');

    // Validate seed phrase
    const isValid = await mnemonicValidate(seedPhrase);
    if (!isValid) {
      throw new Error('Invalid seed phrase');
    }

    // Generate key pair from seed phrase
    const keyPair = await mnemonicToPrivateKey(seedPhrase);

    // Create wallet contract
    this.wallet = WalletContractV4.create({
      workchain: 0,
      publicKey: keyPair.publicKey
    });

    // Open wallet contract with TON client
    this.walletContract = this.tonClient.open(this.wallet);

    console.log(`✅ Wallet initialized: ${this.wallet.address.toString()}`);

    // Check wallet balance
    const balance = await this.walletContract.getBalance();
    console.log(`💰 Wallet balance: ${fromNano(balance)} TON`);

    if (balance === 0n) {
      throw new Error('Wallet has no TON balance. Please fund the wallet first.');
    }
  }

  async getSwapQuote(config: SwapConfig): Promise<any> {
    console.log('📊 Getting swap quote...');

    const amount = DedustUtils.parseAmount(config.amount, config.fromDecimals);
    const slippageBps = DedustUtils.percentToBps(config.slippagePercent);

    const quoteRequest = {
      in_minter: config.fromToken,
      out_minter: config.toToken,
      amount: amount,
      swap_mode: 'exact_in' as const,
      slippage_bps: slippageBps,
      max_splits: 4,
      max_length: 3,
      only_verified_pools: true,
    };

    console.log('Quote request:', {
      from: config.fromToken === 'native' ? 'TON' : config.fromToken.slice(0, 10) + '...',
      to: config.toToken.slice(0, 10) + '...',
      amount: config.amount,
      slippage: `${config.slippagePercent}%`
    });

    const quote = await this.dedustClient.getQuote(quoteRequest);

    if (!quote.swap_is_possible) {
      throw new Error('Swap is not possible with current parameters');
    }

    if (!quote.swap_data || !quote.out_amount) {
      throw new Error('Invalid quote response - missing swap data');
    }

    console.log('✅ Quote received:');
    console.log(`  Input: ${DedustUtils.formatAmount(quote.in_amount!, config.fromDecimals)} ${config.fromToken === 'native' ? 'TON' : 'tokens'}`);
    console.log(`  Output: ${DedustUtils.formatAmount(quote.out_amount, config.toDecimals)} tokens`);
    console.log(`  Improvement: ${DedustUtils.formatAmount(quote.improvement!, config.toDecimals)} tokens`);
    console.log(`  Routes: ${quote.swap_data.routes?.length || 0}`);

    return quote;
  }

  async buildSwapTransaction(quote: any): Promise<any> {
    console.log('🔧 Building swap transaction...');

    const swapRequest = {
      sender_address: this.wallet.address.toString(),
      swap_data: quote.swap_data
    };

    const swapResponse = await this.dedustClient.buildSwap(swapRequest);

    console.log(`✅ Swap transaction built with ${swapResponse.transactions.length} transaction(s)`);

    return swapResponse;
  }

  async sendSwapTransaction(swapResponse: any, seedPhrase: string[]): Promise<void> {
    console.log('📤 Sending swap transaction to blockchain...');

    // Get current sequence number
    const seqno = await this.walletContract.getSeqno();
    console.log(`Current seqno: ${seqno}`);

    // Get key pair for signing
    const keyPair = await mnemonicToPrivateKey(seedPhrase);

    // Prepare messages from swap response
    const messages = swapResponse.transactions.map((tx: any) => {
      return internal({
        to: tx.address,
        value: fromNano(tx.amount), // Convert amount to nanotons using toNano helper
        body: Cell.fromBase64(tx.payload)
      });
    });

    console.log(`Prepared ${messages.length} message(s) for transaction`);

    // Create and send transfer
    const transfer = await this.walletContract.createTransfer({
      seqno: seqno,
      secretKey: keyPair.secretKey,
      messages: messages
    });

    console.log('🚀 Sending transaction...');
    await this.walletContract.send(transfer);

    console.log('✅ Transaction sent successfully!');
    console.log(`Transaction will be processed in the next few blocks.`);

    // Wait for confirmation
    console.log('⏳ Waiting for transaction confirmation...');
    await this.waitForTransaction(seqno);
  }

  private async waitForTransaction(seqno: number, maxWait: number = 60000): Promise<void> {
    const startTime = Date.now();

    while (Date.now() - startTime < maxWait) {
      try {
        const currentSeqno = await this.walletContract.getSeqno();
        if (currentSeqno > seqno) {
          console.log('✅ Transaction confirmed!');
          return;
        }
      } catch (error) {
        console.log('⏳ Still waiting for confirmation...');
      }

      await new Promise(resolve => setTimeout(resolve, 3000));
    }

    console.log('⚠️  Transaction confirmation timeout. Check blockchain explorer.');
  }

  async performSwap(config: SwapConfig): Promise<void> {
    try {
      console.log('🚀 Starting DeDust swap process...\n');

      // Step 1: Initialize wallet
      await this.initializeWallet(config.seedPhrase);
      console.log('');

      // Step 2: Get quote
      const quote = await this.getSwapQuote(config);
      console.log('');

      // Step 3: Build transaction
      const swapResponse = await this.buildSwapTransaction(quote);
      console.log('');

      // Step 4: Send transaction
      await this.sendSwapTransaction(swapResponse, config.seedPhrase);
      console.log('');

      console.log('🎉 Swap completed successfully!');

      // Show final balance
      const finalBalance = await this.walletContract.getBalance();
      console.log(`💰 Final wallet balance: ${fromNano(finalBalance)} TON`);

    } catch (error) {
      console.error('❌ Swap failed:', error instanceof Error ? error.message : error);
      throw error;
    }
  }
}

// Example usage function
async function exampleSwap() {
  // IMPORTANT: Replace with your actual seed phrase
  // This is just an example - NEVER share your real seed phrase!
  const EXAMPLE_SEED_PHRASE = [
    'abandon', 'abandon', 'abandon', 'abandon', 'abandon', 'abandon',
    'abandon', 'abandon', 'abandon', 'abandon', 'abandon', 'about'
  ];

  const swapConfig: SwapConfig = {
    seedPhrase: EXAMPLE_SEED_PHRASE,
    fromToken: 'native', // TON
    toToken: 'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE', // SCALE token
    amount: '1.0', // 1 TON
    fromDecimals: 9, // TON has 9 decimals
    toDecimals: 9, // SCALE has 9 decimals
    slippagePercent: 1, // 1% slippage
    // endpoint: 'https://your-ton-api-endpoint.com', // Optional custom endpoint
    // apiKey: 'your-api-key' // Optional API key
  };

  const swapExample = new DedustSwapExample(swapConfig);
  await swapExample.performSwap(swapConfig);
}

// Error handling wrapper
async function runExample() {
  try {
    await exampleSwap();
  } catch (error) {
    console.error('Example failed:', error);
    process.exit(1);
  }
}

// Export for use in other modules
export { DedustSwapExample, SwapConfig };

// Run example if this file is executed directly
if (require.main === module) {
  runExample();
}