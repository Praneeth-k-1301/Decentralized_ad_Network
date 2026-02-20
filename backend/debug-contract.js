                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            import { ethers } from 'ethers';
import dotenv from 'dotenv';

dotenv.config();

const CONTRACT_ABI = [
  "function releasePayment(address advertiser, uint256 amount) public returns (bool)",
  "function getBalance() public view returns (uint256)",
  "function owner() public view returns (address)"
];

async function checkContract() {
  console.log('\n' + '='.repeat(60));
  console.log('🔍 Smart Contract Debugging Tool');
  console.log('='.repeat(60) + '\n');

  const INFURA_API_KEY = process.env.INFURA_API_KEY;
  const PRIVATE_KEY = process.env.PRIVATE_KEY;
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

  if (!INFURA_API_KEY || !PRIVATE_KEY || !CONTRACT_ADDRESS) {
    console.error('❌ Missing environment variables in .env file!');
    console.log('Required: INFURA_API_KEY, PRIVATE_KEY, CONTRACT_ADDRESS\n');
    process.exit(1);                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
  }

  console.log('📋 Configuration:');
  console.log(`   Contract Address: ${CONTRACT_ADDRESS}`);
  console.log(`   Network: Sepolia Testnet\n`);

  try {
    // Connect to Sepolia via Infura
    const provider = new ethers.JsonRpcProvider(
      `https://sepolia.infura.io/v3/${INFURA_API_KEY}`
    );

    // Get wallet
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    console.log('👛 Wallet Address:', wallet.address);

    // Check wallet balance
    const walletBalance = await provider.getBalance(wallet.address);
    console.log(`   Wallet Balance: ${ethers.formatEther(walletBalance)} ETH`);
    
    if (walletBalance === 0n) {
      console.log('   ⚠️  WARNING: Wallet has no ETH! Get Sepolia ETH from faucet.');
    }
    console.log('');

    // Check if contract exists
    console.log('🔎 Checking Contract...');
    const code = await provider.getCode(CONTRACT_ADDRESS);
    
    if (code === '0x') {
      console.error('❌ ERROR: No contract found at this address!');
      console.log('\n📝 Solutions:');
      console.log('   1. Deploy your contract to Sepolia testnet using Remix IDE');
      console.log('   2. Update CONTRACT_ADDRESS in .env file');
      console.log('   3. Verify deployment at: https://sepolia.etherscan.io/address/' + CONTRACT_ADDRESS);
      console.log('');
      process.exit(1);
    }

    console.log('✅ Contract exists at this address');
    console.log(`   Bytecode size: ${(code.length - 2) / 2} bytes\n`);

    // Check contract balance
    const contractBalance = await provider.getBalance(CONTRACT_ADDRESS);
    console.log('💰 Contract Balance:', ethers.formatEther(contractBalance), 'ETH');
    
    if (contractBalance === 0n) {
      console.log('   ❌ ERROR: Contract has no ETH!');
      console.log('\n📝 Solution:');
      console.log('   Send ETH to contract address:');
      console.log(`   ${CONTRACT_ADDRESS}`);
      console.log('   Minimum: 0.1 ETH (for ~100 payments)');
      console.log('');
      process.exit(1);
    } else if (contractBalance < ethers.parseEther('0.001')) {
      console.log('   ⚠️  WARNING: Contract balance low! Can only make a few payments.');
    } else {
      console.log('   ✅ Contract has sufficient balance');
    }
    console.log('');

    // Try to connect to contract
    try {
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);
      console.log('📄 Contract Functions:');
      console.log('   ✅ releasePayment(address, uint256)');
      
      // Try to call getBalance if it exists
      try {
        const balance = await contract.getBalance();
        console.log('   ✅ getBalance() - Returns:', ethers.formatEther(balance), 'ETH');
      } catch (e) {
        console.log('   ⚠️  getBalance() - Not available or view call failed');
      }

      // Try to get owner if it exists
      try {
        const owner = await contract.owner();
        console.log('   ✅ owner() - Returns:', owner);
        
        if (owner.toLowerCase() !== wallet.address.toLowerCase()) {
          console.log('   ⚠️  WARNING: Your wallet is NOT the contract owner!');
          console.log(`      Owner: ${owner}`);
          console.log(`      Your wallet: ${wallet.address}`);
        }
      } catch (e) {
        console.log('   ⚠️  owner() - Not available');
      }
      
      console.log('');
      console.log('🎯 Test Transaction:');
      console.log('   Attempting to estimate gas for releasePayment...');
      
      const testAddress = wallet.address;
      const testAmount = ethers.parseEther('0.001');
      
      const gasEstimate = await contract.releasePayment.estimateGas(testAddress, testAmount);
      console.log(`   ✅ Gas estimate: ${gasEstimate.toString()} units`);
      console.log(`   💵 Estimated cost: ~${ethers.formatEther(gasEstimate * 20000000000n)} ETH`);
      
      console.log('\n✅ All checks passed! Contract is ready to use.\n');
      
    } catch (error) {
      console.error('❌ ERROR: Failed to interact with contract');
      console.log('   Error:', error.message);
      console.log('\n📝 Possible issues:');
      console.log('   1. Contract ABI does not match deployed contract');
      console.log('   2. Contract function signature is different');
      console.log('   3. Contract requires different permissions');
      console.log('   4. Contract is paused or has restrictions');
      console.log('\n🔍 Verify your contract at:');
      console.log(`   https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}\n`);
    }

  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.log('');
  }
}

checkContract();
