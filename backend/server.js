import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';
import { ethers } from 'ethers';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Smart contract ABI (minimal for releasePayment function)
const CONTRACT_ABI = [
  "function releasePayment(address _publisher) public returns (bool)",
  "function getBalance() public view returns (uint256)",
  "function advertiser() public view returns (address)",
  "function publisher() public view returns (address)"
];

// In-memory ad storage (Simulating IPFS CID mapping)
let ads = [
  {
    id: "QmDefaultAd123",
    title: "Premium Decentralized Ad",
    image: "https://via.placeholder.com/400x200?text=Your+Ad+Here",
    targetUrl: "https://example.com"
  }
];

// Initialize provider and wallet
let provider;
let wallet;
let contract;

try {
  const INFURA_API_KEY = process.env.INFURA_API_KEY;
  const PRIVATE_KEY = process.env.PRIVATE_KEY;
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

  if (INFURA_API_KEY && PRIVATE_KEY && CONTRACT_ADDRESS) {
    // Connect to Infura Sepolia
    provider = new ethers.JsonRpcProvider(
      `https://sepolia.infura.io/v3/${INFURA_API_KEY}`
    );

    // Create wallet instance
    wallet = new ethers.Wallet(PRIVATE_KEY, provider);

    // Create contract instance
    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

    console.log('Ethereum connection initialized');
    console.log('Wallet address:', wallet?.address || 'not configured');
  } else {
    console.warn('Missing environment variables. Smart contract calls will be disabled.');
  }
} catch (error) {
  console.error('Error initializing Ethereum connection:', error.message);
}

// Endpoint to fetch current ads
app.get('/get-ads', (req, res) => {
  res.json(ads);
});

// Endpoint to upload a new ad (Mimicking IPFS CID generation)
app.post('/upload-ad', (req, res) => {
  const { title, image, targetUrl } = req.body;
  const newAd = {
    id: "Qm" + Math.random().toString(36).substring(2, 15), // Simulated IPFS CID
    title,
    image,
    targetUrl
  };
  ads.push(newAd);
  res.json({ message: 'Ad Uploaded to IPFS (Simulated)', ad: newAd });
});

// POST /simulate-click endpoint
app.post('/simulate-click', async (req, res) => {
  try {
    const clickData = req.body;
    console.log('Received click data:', clickData);

    // Prepare features for ML API
    const mlFeatures = {
      clickFrequency: clickData.clickFrequency || 1,
      timeInterval: clickData.timeInterval || 1000,
      deviceType: clickData.deviceType || 'desktop',
      walletAddress: clickData.walletAddress || 'unknown'
    };

    console.log('Sending to ML API:', mlFeatures);

    // Call Flask ML API
    let mlResponse;
    try {
      mlResponse = await axios.post('http://localhost:5000/predict', mlFeatures, {
        timeout: 5000
      });
    } catch (mlError) {
      console.error('ML API error:', mlError.message);
      return res.status(503).json({
        message: 'ML API is not available. Please start the Flask server on port 5000.',
        error: mlError.message
      });
    }

    console.log('ML API response:', mlResponse.data);

    const prediction = mlResponse.data.result || mlResponse.data.prediction;

    // Check if click is valid (result = 1 means valid, 0 means fraud)
    if (prediction === 1) {
      // Valid click - call smart contract
      if (contract && wallet) {
        try {
          // Identify the recipient (The wallet address the user connected on the frontend)
          const publisherAddress = clickData.walletAddress;
          const contractAddress = await contract.getAddress();
          const contractBalance = await provider.getBalance(contractAddress);

          console.log('--- VALID CLICK VERIFIED BY ML ---');
          console.log('Target Ad ID:', clickData.adId);
          console.log('Paying Publisher:', publisherAddress);
          console.log('Contract Budget Remaining:', ethers.formatEther(contractBalance), 'ETH');

          if (!publisherAddress) {
            return res.status(400).json({
              message: 'Valid click, but no wallet linked to dashboard',
              valid: true
            });
          }

          // Check contract balance first
          if (contractBalance === 0n) {
            console.error('Contract balance is zero!');
            return res.status(500).json({
              message: 'Valid click detected, but contract has zero funds',
              valid: true,
              solution: 'Fund the contract: ' + contractAddress
            });
          }

          // Release payment to the specific publisher who clicked
          const tx = await contract.releasePayment(publisherAddress);
          console.log('Transaction Sent! Hash:', tx.hash);
          console.log('Waiting for confirmation...');

          // Wait for transaction confirmation
          const receipt = await tx.wait();
          console.log('Payment Confirmed in Block:', receipt.blockNumber);

          return res.json({
            message: 'Payment Released',
            valid: true,
            transactionHash: tx.hash,
            blockNumber: receipt.blockNumber,
            explorerUrl: `https://sepolia.etherscan.io/tx/${tx.hash}`
          });
        } catch (contractError) {
          console.error('Smart contract error:', contractError);

          // Provide more detailed error message
          let errorMessage = contractError.message;
          let solution = '';

          if (errorMessage.includes('insufficient funds')) {
            solution = 'Your wallet needs more ETH for gas fees. Get Sepolia ETH from a faucet.';
          } else if (errorMessage.includes('missing revert data') || errorMessage.includes('CALL_EXCEPTION')) {
            solution = 'Contract may not exist, function may not match ABI, or contract has insufficient balance. Check contract on Sepolia Etherscan.';
          } else if (errorMessage.includes('nonce')) {
            solution = 'Transaction nonce issue. Try restarting the backend server.';
          }

          return res.status(500).json({
            message: 'Valid click detected, but payment failed',
            valid: true,
            error: contractError.message,
            solution: solution,
            contractAddress: process.env.CONTRACT_ADDRESS,
            checkContract: `https://sepolia.etherscan.io/address/${process.env.CONTRACT_ADDRESS}`
          });
        }
      } else {
        // Contract not initialized, but click is valid
        return res.json({
          message: 'Payment Released (simulation mode - contract not configured)',
          valid: true,
          note: 'Configure PRIVATE_KEY, INFURA_API_KEY, and CONTRACT_ADDRESS to enable actual payments'
        });
      }
    } else {
      // Fraud detected
      return res.json({
        message: 'Fraud Detected',
        valid: false,
        reason: 'ML model flagged this click as fraudulent'
      });
    }
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      message: 'Internal server error',
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    contractConfigured: !!contract,
    walletAddress: wallet?.address || 'not configured'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
