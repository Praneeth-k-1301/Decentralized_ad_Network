# Decentralized Ad System - Backend

Node.js Express backend for the decentralized advertisement system.

## Features

- POST `/simulate-click` endpoint that:
  - Receives click data from frontend
  - Sends features to Flask ML API for fraud detection
  - Calls Ethereum smart contract `releasePayment()` if click is valid
  - Returns appropriate response

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   - Copy `.env.example` to `.env`
   - Fill in your actual values:
     ```
     PORT=3001
     PRIVATE_KEY=your_ethereum_private_key
     INFURA_API_KEY=your_infura_project_id
     CONTRACT_ADDRESS=your_deployed_contract_address
     ```

3. **Get Infura API Key:**
   - Go to [Infura](https://infura.io/)
   - Create a free account
   - Create a new project
   - Copy the Project ID (this is your INFURA_API_KEY)

4. **Get Private Key:**
   - Export from MetaMask (Account Details → Export Private Key)
   - ⚠️ **NEVER share or commit your private key!**
   - Use a test account with minimal funds

## Running

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:3001`

## API Endpoints

### POST /simulate-click

Receives click data, validates with ML API, and processes payment.

**Request Body:**
```json
{
  "clickFrequency": 5,
  "timeInterval": 2500,
  "deviceType": "desktop",
  "walletAddress": "0x..."
}
```

**Response (Valid Click):**
```json
{
  "message": "Payment Released",
  "valid": true,
  "transactionHash": "0x...",
  "blockNumber": 12345
}
```

**Response (Fraud Detected):**
```json
{
  "message": "Fraud Detected",
  "valid": false,
  "reason": "ML model flagged this click as fraudulent"
}
```

### GET /health

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "contractConfigured": true,
  "walletAddress": "0x..."
}
```

## Architecture

1. Frontend → Express Backend (port 3001)
2. Express Backend → Flask ML API (port 5000)
3. Express Backend → Ethereum Smart Contract (Sepolia testnet)

## Dependencies

- `express` - Web framework
- `cors` - CORS middleware
- `dotenv` - Environment variables
- `axios` - HTTP client for ML API calls
- `ethers` - Ethereum library for smart contract interaction

## Notes

- The backend will work in simulation mode if environment variables are not configured
- Make sure the Flask ML API is running on port 5000
- Smart contract must have a `releasePayment(address, uint256)` function
- Uses Infura Sepolia testnet RPC endpoint
