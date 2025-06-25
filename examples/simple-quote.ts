import { DedustRouterV2Client, DedustUtils } from '../src';

/**
 * Simple example showing how to get a quote without sending transactions
 * This is useful for testing and understanding the API without spending TON
 */

async function getQuoteExample() {
  console.log('🔍 Getting DeDust swap quote...\n');

  // Initialize DeDust client
  const client = new DedustRouterV2Client();

  try {
    // Example: Get quote for swapping 1 TON to SCALE token
    const quote = await client.getQuote({
      in_minter: 'native', // TON
      out_minter: 'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE', // SCALE token
      amount: DedustUtils.parseAmount('1.0', 9), // 1 TON
      swap_mode: 'exact_in',
      slippage_bps: 100, // 1% slippage
      max_splits: 4,
      max_length: 3,
      only_verified_pools: true,
    });

    console.log('✅ Quote received:');
    console.log(`  Swap possible: ${quote.swap_is_possible}`);
    
    if (quote.swap_is_possible && quote.out_amount) {
      console.log(`  Input amount: ${DedustUtils.formatAmount(quote.in_amount!, 9)} TON`);
      console.log(`  Expected output: ${DedustUtils.formatAmount(quote.out_amount, 9)} SCALE`);
      console.log(`  Improvement over direct swap: ${DedustUtils.formatAmount(quote.improvement!, 9)} SCALE`);
      console.log(`  Number of routes: ${quote.swap_data?.routes?.length || 0}`);
      
      // Display route information
      if (quote.display_data && quote.display_data.length > 0) {
        console.log('\n📊 Route details:');
        quote.display_data.forEach((route, index) => {
          console.log(`  Route ${index + 1} (${route.in_percent?.toFixed(1)}% of input):`);
          route.steps?.forEach((step, stepIndex) => {
            console.log(`    Step ${stepIndex + 1}: ${step.in_minter?.symbol || 'Unknown'} → ${step.out_minter?.symbol || 'Unknown'}`);
            console.log(`      Protocol: ${step.protocol?.name || 'Unknown'}`);
            console.log(`      Pool: ${step.pool_address?.slice(0, 10)}...`);
          });
        });
      }

      // Estimate network fees
      let totalNetworkFee = '0';
      if (quote.display_data) {
        for (const route of quote.display_data) {
          if (route.network_fee) {
            totalNetworkFee = DedustUtils.addAmounts(totalNetworkFee, route.network_fee);
          }
        }
      }
      console.log(`\n💰 Estimated network fee: ${DedustUtils.formatAmount(totalNetworkFee, 9)} TON`);
      
    } else {
      console.log('❌ Swap not possible with current parameters');
      console.log('Try adjusting slippage, max_splits, or other parameters');
    }

  } catch (error) {
    console.error('❌ Quote failed:', error instanceof Error ? error.message : error);
  }
}

// Different token pairs to try
async function multipleQuotesExample() {
  console.log('\n🔄 Testing multiple token pairs...\n');
  
  const client = new DedustRouterV2Client();
  
  const tokenPairs = [
    {
      name: 'TON → USDT',
      in_minter: 'native',
      out_minter: 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs',
      amount: '10.0',
      in_decimals: 9,
      out_decimals: 6
    },
    {
      name: 'TON → SCALE',
      in_minter: 'native', 
      out_minter: 'EQBlqsm144Dq6SjbPI4jjZvA1hqTIP3CvHovbIfW_t-SCALE',
      amount: '5.0',
      in_decimals: 9,
      out_decimals: 9
    }
  ];

  for (const pair of tokenPairs) {
    try {
      console.log(`📊 Getting quote for ${pair.name}...`);
      
      const quote = await client.getQuote({
        in_minter: pair.in_minter,
        out_minter: pair.out_minter,
        amount: DedustUtils.parseAmount(pair.amount, pair.in_decimals),
        swap_mode: 'exact_in',
        slippage_bps: 100,
        max_splits: 2,
        max_length: 2,
      });

      if (quote.swap_is_possible && quote.out_amount) {
        const outputAmount = DedustUtils.formatAmount(quote.out_amount, pair.out_decimals);
        console.log(`  ✅ ${pair.amount} → ${outputAmount} (possible)`);
      } else {
        console.log(`  ❌ Not possible`);
      }
      
    } catch (error) {
      console.log(`  ❌ Error: ${error instanceof Error ? error.message : error}`);
    }
    
    console.log('');
  }
}

// Run examples
async function runExamples() {
  await getQuoteExample();
  await multipleQuotesExample();
}

// Export for use in other modules
export { getQuoteExample, multipleQuotesExample };

// Run if executed directly
if (require.main === module) {
  runExamples().catch(console.error);
}