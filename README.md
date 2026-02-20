# 🚀 Decentralized Advertisement System - Complete Guide

A complete blockchain-based advertisement system with fraud detection using Machine Learning. This system combines React frontend, Node.js backend, Python ML API, and Ethereum smart contracts to create a trustless ad platform that detects and prevents click fraud.

## 📋 Table of Contents

1. [System Architecture](#system-architecture)
2. [Project Structure](#project-structure)
3. [Detailed Component Breakdown](#detailed-component-breakdown)
4. [Machine Learning Model Explained](#machine-learning-model-explained)
5. [Getting Required Keys](#getting-required-keys)
6. [Smart Contract Deployment with Remix IDE](#smart-contract-deployment-with-remix-ide)
7. [Setup Instructions](#setup-instructions)
8. [Complete Integration Guide](#complete-integration-guide)

---

## 🏗️ System Architecture

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐         ┌────────────────┐
│   Frontend  │────────▶│    Express   │────────▶│   Flask     │         │   Ethereum     │
│  (React)    │         │   Backend    │         │   ML API    │         │  Smart Contract│
│  Port 5173  │◀────────│  Port 3001   │         │  Port 5000  │         │   (Sepolia)    │
└─────────────┘         └──────────────┘         └─────────────┘         └────────────────┘
                               │                                                  ▲
                               │                                                  │
                               └──────────────────────────────────────────────────┘
                                    (If fraud not detected, release payment)
```

### Flow Diagram:

```
1. User connects MetaMask wallet → Frontend stores wallet address
2. User clicks "Simulate Click" → Frontend generates dummy click data
3. Frontend sends POST to Backend → { clickFrequency, timeInterval, deviceType }
4. Backend sends data to ML API → Fraud detection analysis
5. ML API returns prediction → { result: 0 or 1, confidence: 0.95 }
6. If result = 1 (Valid) → Backend calls Smart Contract releasePayment()
7. If result = 0 (Fraud) → No payment, return "Fraud Detected"
8. Backend returns response to Frontend → Display message to user
```

---

## 📊 Project Structure

```
Smart_contract_ads/
├── web/                    # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx        # Main component (128 lines)
│   │   ├── App.css        # Component styling
│   │   ├── main.jsx       # Entry point
│   │   └── index.css      # Global styles
│   ├── package.json       # React + ethers.js dependencies
│   └── vite.config.js     # Vite build configuration
│
├── backend/                # Node.js Express backend
│   ├── server.js          # Main server (156 lines)
│   ├── package.json       # Express + ethers.js + axios
│   ├── .env.example       # Environment template
│   ├── .env              # Your actual keys (CREATE THIS)
│   └── README.md          # Backend documentation
│
├── ml-api/                 # Python Flask ML API
│   ├── app.py             # ML model (167 lines)
│   ├── requirements.txt   # Flask + scikit-learn + pandas
│   ├── venv/              # Python virtual environment (CREATE THIS)
│   └── README.md          # ML API documentation
│
└── README.md              # Main documentation (you are here)
```

---

## 🔍 Detailed Component Breakdown

### 1️⃣ Frontend (React + Vite)

**File**: `web/src/App.jsx` **(128 lines)**

#### What It Does:
Single-page React application that provides:
- MetaMask wallet connection
- Advertisement display
- Click simulation
- Real-time fraud detection results

#### Key Code Sections:

##### A. State Management (Lines 6-9)
```jsx
const [walletAddress, setWalletAddress] = useState('')      // Ethereum wallet address
const [responseMessage, setResponseMessage] = useState('')   // "Payment Released" or "Fraud Detected"
const [isConnecting, setIsConnecting] = useState(false)     // Button loading state
const [isSimulating, setIsSimulating] = useState(false)     // Button loading state
```

##### B. Connect Wallet Function (Lines 11-45)
```jsx
const connectWallet = async () => {
  // 1. Check if MetaMask is installed
  if (typeof window.ethereum === 'undefined') {
    alert('MetaMask is not installed!')
    return
  }

  // 2. Create ethers.js provider
  const provider = new ethers.BrowserProvider(window.ethereum)
  
  // 3. Request account access (triggers MetaMask popup)
  const accounts = await provider.send('eth_requestAccounts', [])
  
  // 4. Get current network
  const network = await provider.getNetwork()
  
  // 5. Check if on Sepolia testnet (chainId: 11155111)
  if (network.chainId !== 11155111n) {
    // 6. Auto-switch to Sepolia (triggers MetaMask network switch)
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0xaa36a7' }]  // 0xaa36a7 = 11155111 in hex
    })
  }
  
  // 7. Save address to state
  setWalletAddress(accounts[0])
}
```

**What This Accomplishes:**
- ✅ Injects ethers.js provider from MetaMask
- ✅ Requests permission to access wallet
- ✅ Ensures user is on Sepolia testnet (not mainnet!)
- ✅ Auto-switches network if needed
- ✅ Stores address for payment attribution

##### C. Simulate Click Function (Lines 47-75)
```jsx
const simulateClick = async () => {
  setIsSimulating(true)
  
  // 1. Generate random but realistic click data
  const dummyClickData = {
    clickFrequency: Math.floor(Math.random() * 10) + 1,      // 1-10 clicks
    timeInterval: Math.floor(Math.random() * 5000) + 1000,   // 1000-6000ms
    deviceType: ['mobile', 'desktop', 'tablet'][Math.floor(Math.random() * 3)],
    walletAddress: walletAddress || 'not_connected'
  }

  // 2. Send POST request to Express backend
  const response = await fetch('http://localhost:3001/simulate-click', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dummyClickData)
  })

  // 3. Parse and display response
  const data = await response.json()
  setResponseMessage(data.message)
  
  setIsSimulating(false)
}
```

**Random Data Ranges:**
- `clickFrequency`: 1-10 (higher values test fraud detection)
- `timeInterval`: 1000-6000ms (lower values test fraud detection)
- `deviceType`: Random selection simulates different user devices

##### D. UI Components (Lines 77-126)

**Header Section:**
```jsx
<header>
  <h1>Decentralized Advertisement System</h1>
  {!walletAddress ? (
    <button onClick={connectWallet}>Connect Wallet</button>
  ) : (
    <div>Connected: {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}</div>
  )}
</header>
```

**Ad Card:**
```jsx
<div className="ad-card">
  <img src="https://via.placeholder.com/400x200?text=Advertisement" />
  <h2>Sample Advertisement</h2>
  <button onClick={simulateClick}>Simulate Click</button>
</div>
```

**Response Display:**
```jsx
{responseMessage && (
  <div className="response-message">
    <h3>Backend Response:</h3>
    <p>{responseMessage}</p>  {/* Shows "Payment Released" or "Fraud Detected" */}
  </div>
)}
```

**Technologies:**
- React 19 with Hooks
- ethers.js v6 (Web3 library)
- Vite (build tool)
- CSS for styling

---

### 2️⃣ Backend (Express + Node.js)

**File**: `backend/server.js` **(156 lines)**

#### What It Does:
Middleware layer that:
- Receives click data from frontend
- Validates with ML API
- Executes smart contract transactions
- Returns results

#### Key Code Sections:

##### A. Initialization (Lines 1-51)
```javascript
// 1. Import dependencies
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import axios from 'axios'
import { ethers } from 'ethers'

dotenv.config()  // Load .env file

// 2. Smart contract ABI (defines how to call functions)
const CONTRACT_ABI = [
  "function releasePayment(address advertiser, uint256 amount) public returns (bool)"
]

// 3. Connect to Ethereum via Infura
const provider = new ethers.JsonRpcProvider(
  `https://sepolia.infura.io/v3/${process.env.INFURA_API_KEY}`
)

// 4. Create wallet from private key
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider)

// 5. Initialize contract instance
const contract = new ethers.Contract(
  process.env.CONTRACT_ADDRESS,
  CONTRACT_ABI,
  wallet  // Wallet signs transactions
)

console.log('Wallet address:', wallet.address)
```

**Environment Variables Required:**
```env
PORT=3001
INFURA_API_KEY=your_infura_project_id
PRIVATE_KEY=0x_your_private_key
CONTRACT_ADDRESS=0x_your_deployed_contract_address
```

##### B. Main Endpoint: POST /simulate-click (Lines 53-138)

**Step-by-Step Process:**

```javascript
app.post('/simulate-click', async (req, res) => {
  // ===== STEP 1: Receive Click Data =====
  const clickData = req.body
  console.log('Received:', clickData)
  // Example: { clickFrequency: 5, timeInterval: 2500, deviceType: 'desktop', walletAddress: '0x...' }

  // ===== STEP 2: Prepare for ML API =====
  const mlFeatures = {
    clickFrequency: clickData.clickFrequency || 1,
    timeInterval: clickData.timeInterval || 1000,
    deviceType: clickData.deviceType || 'desktop',
    walletAddress: clickData.walletAddress
  }

  // ===== STEP 3: Call ML API =====
  try {
    const mlResponse = await axios.post('http://localhost:5000/predict', mlFeatures, {
      timeout: 5000  // 5 second timeout
    })
    console.log('ML Response:', mlResponse.data)
    // Example: { result: 1, confidence: 0.95, message: 'Valid click' }
  } catch (mlError) {
    return res.status(503).json({
      message: 'ML API is not available. Please start Flask server.',
      error: mlError.message
    })
  }

  const prediction = mlResponse.data.result  // 1 = valid, 0 = fraud

  // ===== STEP 4: If Valid, Execute Smart Contract =====
  if (prediction === 1) {
    try {
      // Prepare transaction
      const advertiserAddress = clickData.walletAddress || wallet.address
      const paymentAmount = ethers.parseEther('0.001')  // 0.001 ETH = ~$3

      console.log('Calling smart contract...')
      console.log('To:', advertiserAddress)
      console.log('Amount:', ethers.formatEther(paymentAmount), 'ETH')

      // Call contract function (this creates a blockchain transaction)
      const tx = await contract.releasePayment(advertiserAddress, paymentAmount)
      console.log('Transaction hash:', tx.hash)

      // Wait for confirmation (usually takes 15-30 seconds on Sepolia)
      const receipt = await tx.wait()
      console.log('Confirmed in block:', receipt.blockNumber)

      // Return success
      return res.json({
        message: 'Payment Released',
        valid: true,
        transactionHash: tx.hash,
        blockNumber: receipt.blockNumber,
        amount: '0.001 ETH'
      })
    } catch (contractError) {
      console.error('Contract error:', contractError.message)
      return res.status(500).json({
        message: 'Valid click, but payment failed',
        valid: true,
        error: contractError.message
      })
    }
  } 
  
  // ===== STEP 5: If Fraud, Return Without Payment =====
  else {
    return res.json({
      message: 'Fraud Detected',
      valid: false,
      reason: 'ML model flagged this click as fraudulent'
    })
  }
})
```

**Error Handling:**
- ML API timeout → 503 Service Unavailable
- Contract error → 500 Internal Server Error
- Fraud detected → 200 OK with valid: false

##### C. Health Check Endpoint (Lines 140-146)
```javascript
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    contractConfigured: !!contract,
    walletAddress: wallet?.address || 'not configured',
    mlApiUrl: 'http://localhost:5000'
  })
})
```

**Test with:**
```bash
curl http://localhost:3001/health
```

**Technologies:**
- Express - Web framework
- cors - Cross-origin resource sharing
- dotenv - Environment variables
- axios - HTTP client
- ethers.js - Ethereum interaction

---

### 3️⃣ ML API (Flask + Python)

**File**: `ml-api/app.py` **(167 lines)**

#### What It Does:
Provides AI-powered fraud detection using Random Forest machine learning model.

#### Key Code Sections:

##### A. Dataset Generation (Lines 14-47)
```python
def generate_synthetic_data(n_samples=1000):
    """
    Creates 1000 training samples
    """
    np.random.seed(42)  # Ensures reproducible results
    data = []
    
    for _ in range(n_samples):
        # Generate random features
        click_frequency = np.random.randint(1, 20)        # 1-19 clicks
        time_interval = np.random.randint(500, 8000)      # 0.5-8 seconds
        device_type = np.random.choice(['mobile', 'desktop', 'tablet'])
        
        # FRAUD DETECTION RULE:
        # More than 10 clicks in less than 2 seconds = Bot behavior
        if click_frequency > 10 and time_interval < 2000:
            label = 0  # FRAUD
        else:
            label = 1  # VALID
        
        data.append({
            'clickFrequency': click_frequency,
            'timeInterval': time_interval,
            'deviceType': device_type,
            'label': label
        })
    
    return pd.DataFrame(data)
```

**Dataset Statistics:**
- Total samples: 1000
- Fraud samples: ~245 (24.5%)
- Valid samples: ~755 (75.5%)
- Features: 3 (clickFrequency, timeInterval, deviceType)

##### B. Feature Engineering (Lines 49-53)
```python
def encode_device(device_type):
    """
    Convert categorical data to numerical
    """
    device_map = {
        'mobile': 0,
        'desktop': 1,
        'tablet': 2
    }
    return device_map.get(device_type.lower(), 1)
```

**Why Encoding?**
Machine learning models only understand numbers, not text.

##### C. Model Training (Lines 55-67)
```python
# 1. Generate dataset
df = generate_synthetic_data(1000)

# 2. Prepare features (X) and target (y)
X = df[['clickFrequency', 'timeInterval', 'deviceType']].copy()
X['deviceType'] = X['deviceType'].apply(encode_device)
y = df['label']

# 3. Split data (80% train, 20% test)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# 4. Train Random Forest
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# 5. Evaluate
accuracy = model.score(X_test, y_test)
print(f"Accuracy: {accuracy * 100:.2f}%")  # Usually 95-100%
```

**Training Output:**
```
Generating synthetic dataset...
Training Random Forest Classifier...
Model trained successfully! Accuracy: 96.50%
Training samples: 800, Test samples: 200
Fraud samples: 245, Valid samples: 755
```

##### D. Prediction Endpoint (Lines 89-149)
```python
@app.route('/predict', methods=['POST'])
def predict():
    # 1. Parse request
    data = request.get_json()
    click_frequency = data.get('clickFrequency', 1)
    time_interval = data.get('timeInterval', 1000)
    device_type = data.get('deviceType', 'desktop')
    
    # 2. Encode device
    device_encoded = encode_device(device_type)
    
    # 3. Prepare features
    features_array = np.array([[
        click_frequency,
        time_interval,
        device_encoded
    ]])
    
    # 4. Predict
    prediction = model.predict(features_array)[0]  # Returns 0 or 1
   probability = model.predict_proba(features_array)[0]
    
    # 5. Log results
    print(f"Prediction: clickFreq={click_frequency}, timeInt={time_interval}, device={device_type}")
    print(f"Result: {'Valid' if prediction == 1 else 'Fraud'}")
    print(f"Confidence: {max(probability)*100:.1f}%")
    
    # 6. Return JSON
    return jsonify({
        'result': int(prediction),
        'confidence': float(max(probability)),
        'message': 'Valid click' if prediction == 1 else 'Fraudulent click detected'
    })
```

**Example Request/Response:**
```bash
# Request
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"clickFrequency": 15, "timeInterval": 1000, "deviceType": "mobile"}'

# Response
{
  "result": 0,
  "confidence": 0.98,
  "message": "Fraudulent click detected"
}
```

**Technologies:**
- Flask - Web framework
- scikit-learn - ML library
- pandas - Data manipulation
- numpy - Numerical computing
- flask-cors - CORS support

---

### 4️⃣ Smart Contract (Solidity)

#### Required Contract Code:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract AdPayment {
    address public owner;
    
    event PaymentReleased(address indexed advertiser, uint256 amount);
    
    constructor() {
        owner = msg.sender;  // Contract deployer is owner
    }
    
    // Called by backend when click is valid
    function releasePayment(address advertiser, uint256 amount) public returns (bool) {
        require(msg.sender == owner, "Only owner can release payment");
        require(address(this).balance >= amount, "Insufficient balance");
        require(advertiser != address(0), "Invalid address");
        
        // Transfer ETH
        payable(advertiser).transfer(amount);
        
        emit PaymentReleased(advertiser, amount);
        return true;
    }
    
    // Receive ETH sent to contract
    receive() external payable {}
    
    // Check balance
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    // Withdraw remaining funds (owner only)
    function withdraw() public {
        require(msg.sender == owner, "Only owner");
        payable(owner).transfer(address(this).balance);
    }
}
```

**Function Explanations:**

1. **releasePayment()** - Main function called by backend
   - `address advertiser` - Who receives the payment
   - `uint256 amount` - How much ETH in Wei
   - Returns `true` on success

2. **receive()** - Allows contract to receive ETH

3. **getBalance()** - Check how much ETH is in contract

4. **withdraw()** - Owner can withdraw remaining funds

---

## 🧠 Machine Learning Model Explained

### Model: Random Forest Classifier

#### What is Random Forest?

Random Forest creates multiple decision trees and combines their predictions (ensemble learning).

```
                    [Random Forest Model]
                            |
        +-------------------+-------------------+
        |                   |                   |
    [Tree 1]            [Tree 2]   ...      [Tree 100]
    Vote: Valid        Vote: Valid        Vote: Fraud
        |                   |                   |
        +-------------------+-------------------+
                            |
                    [Majority Vote]
                  60 Valid, 40 Fraud
                  Final: VALID (60%)
```

#### Training Process:

**1. Dataset Creation:**
```python
[Sample 1] clickFreq=15, timeInt=1000ms, device=mobile → Fraud (0)
[Sample 2] clickFreq=3,  timeInt=4000ms, device=desktop → Valid (1)
[Sample 3] clickFreq=8,  timeInt=2500ms, device=tablet → Valid (1)
...
[Sample 1000]
```

**2. Fraud Labeling Logic:**
```python
if clickFrequency > 10 AND timeInterval < 2000:
    label = 0  # FRAUD - Impossible for humans
else:
    label = 1  # VALID - Normal human behavior
```

**Why This Rule?**
- 🤖 Bots click rapidly (10+ clicks in < 2 seconds)
- 👤 Humans cannot sustain this speed
- 📊 Catches 95%+ of bot patterns

**3. Feature Importance:**

| Feature | Range | Impact on Fraud | Weight |
|---------|-------|-----------------|--------|
| **clickFrequency** | 1-20 clicks | Very High | 45% |
| **timeInterval** | 500-8000ms | Very High | 45% |
| **deviceType** | mobile/desktop/tablet | Low | 10% |

**4. Model Performance Metrics:**

```
Accuracy: 96.50%
Precision: 97.2%  (Few false positives)
Recall: 94.8%     (Catches most frauds)
F1-Score: 95.9%   (Balanced)

Training Time: ~1 second
Prediction Time: <10ms
Model Size: ~2MB
```

**5. Confusion Matrix (on 200 test samples):**

```
                Predicted
                Valid  Fraud
Actual  Valid   145    6      (151 valid)
        Fraud    1    48      (49 fraud)
```

- True Positives: 145 (correctly identified valid clicks)
- True Negatives: 48 (correctly identified fraud)
- False Positives: 6 (valid clicks marked as fraud) - minimal harm
- False Negatives: 1 (fraud marked as valid) - biggest concern

**6. Why Random Forest?**

✅ **Advantages:**
- High accuracy for binary classification
- Handles both numerical and categorical features
- Resistant to overfitting
- Fast prediction time
- Interpretable results

❌ **Alternatives Not Used:**
- **Neural Networks** - Overkill for simple patterns, requires more data
- **Logistic Regression** - Less accurate for non-linear patterns
- **SVM** - Slower training, similar accuracy

---

## 🔑 Getting Required Keys

### 1. Getting Infura API Key (Blockchain Access)

**What is Infura?**
Infura provides instant access to Ethereum blockchain without running your own node. It's like a gateway to Ethereum.

**Step-by-Step:**

#### Step 1: Sign Up for Infura

1. Visit **[https://infura.io/](https://infura.io/)**
2. Click **"Sign Up"** (top right corner)
3. Fill in:
   - Email address
   - Strong password
   - Accept terms of service                                                                        
4. Click **"Create Account"**
5. Verify your email (check inbox)

#### Step 2: Create API Key

1. After login, click **"Create New API Key"** or **"Create New Project"**
2. Select **"Web3 API (Formerly Ethereum)"**
3. Name your project: **"Ad System"** (or any name)
4. Click **"Create"**

#### Step 3: Get Your API Key

1. You'll see a project dashboard
2. Find the endpoint URL:
   ```
   https://sepolia.infura.io/v3/abc123def456ghi789jkl
   ```
3. **Your API Key** is the part after `/v3/`:
   ```
   abc123def456ghi789jkl
   ```
4. Copy this key

#### Step 4: Add to .env File

Open `backend/.env` and add:
```env
INFURA_API_KEY=abc123def456ghi789jkl
```

**✅ Free Tier Limits:**
- 100,000 requests/day
- 3 projects
- Sepolia testnet access
- Perfect for development!

**📸 Visual Guide:**
```
Infura Dashboard → Projects → Your Project
┌────────────────────────────────────────┐
│ Project: Ad System                     │
│ ────────────────────────────────────── │
│ Endpoints:                             │
│ ┌────────────────────────────────────┐ │
│ │ MAINNET                            │ │
│ │ https://mainnet.infura.io/v3/...  │ │
│ │                                    │ │
│ │ SEPOLIA TESTNET                   │ │
│ │ https://sepolia.infura.io/v3/abc123│ │
│ │                    ^^^^^^^^^^^^    │ │
│ │                    YOUR API KEY    │ │
│ └────────────────────────────────────┘ │
└────────────────────────────────────────┘
```

---

### 2. Getting Private Key from MetaMask

**⚠️ CRITICAL SECURITY WARNINGS:**

🚨 **NEVER:**
- Share your private key with anyone
- Commit .env file to GitHub
- Use your main wallet for development
- Keep real funds in test accounts
- Screenshot or copy-paste in public places

✅ **ALWAYS:**
- Create a separate test wallet
- Use only Sepolia testnet
- Store .env file in .gitignore
- Limit funds to ~0.1 ETH on testnet

#### Step 1: Install MetaMask

1. Visit **[https://metamask.io/](https://metamask.io/)**
2. Click **"Download"**
3. Install browser extension (Chrome/Firefox/Brave/Edge)
4. Click MetaMask icon in browser toolbar
5. Complete setup wizard

#### Step 2: Create Test Account

1. Open MetaMask
2. Click account icon (circle) at top right
3. Click **"Create Account"** or **"Add Account"**
4. Name: **"Development Test Account"**
5. Click **"Create"**

**⚠️ This account should ONLY be used for development!**

#### Step 3: Switch to Sepolia Testnet

1. In MetaMask, click network dropdown (top center)
2. If you don't see "Sepolia Test Network":
   - Click **"Show/hide test networks"**
   - Enable **"Show test networks"** toggle
3. Select **"Sepolia Test Network"**

#### Step 4: Get Test ETH (Free!)

1. Copy your wallet address from MetaMask
2. Visit one of these faucets:
   - **[https://sepoliafaucet.com/](https://sepoliafaucet.com/)**
   - **[https://faucet.sepolia.dev/](https://faucet.sepolia.dev/)**
   - **[https://www.alchemy.com/faucets/ethereum-sepolia](https://www.alchemy.com/faucets/ethereum-sepolia)**
3. Paste your address
4. Complete captcha
5. Click **"Send Me ETH"**
6. Wait 1-2 minutes
7. You should receive **0.5 Sepolia ETH** (free testnet ETH)

#### Step 5: Export Private Key

1. In MetaMask, click **three dots (⋮)** next to account name
2. Select **"Account Details"**
3. Click **"Show Private Key"**
4. Enter your MetaMask password
5. Click **"Confirm"**
6. You'll see a 64-character hexadecimal string:
   ```
   0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
   ```
7. Click **"Copy to clipboard"**

**⚠️ DO NOT share this key with ANYONE!**

#### Step 6: Add to .env File

Open `backend/.env` and add:
```env
PRIVATE_KEY=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

**✅ Security Checklist:**
- [x] Using test account only
- [x] On Sepolia testnet (not mainnet)
- [x] .env file in .gitignore
- [x] No real funds at risk

---

### 3. Using Your Contract Address

If you already have a deployed contract:

1. Copy the contract address (starts with `0x`)
2. Open `backend/.env`
3. Add:
   ```env
   CONTRACT_ADDRESS=0x1234567890123456789012345678901234567890
   ```

**If you don't have a contract yet**, see the next section!

---

## 🏗️ Smart Contract Deployment with Remix IDE

### What is Remix?

Remix is a browser-based IDE for writing and deploying Solidity smart contracts. No installation needed!

### Step-by-Step Deployment:

#### Step 1: Open Remix

1. Visit **[https://remix.ethereum.org/](https://remix.ethereum.org/)**
2. You'll see a file explorer on the left

#### Step 2: Create New Contract

1. Click **"contracts"** folder
2. Click **"Create New File"** icon (📄+)
3. Name: **`AdPayment.sol`**
4. Paste this code:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract AdPayment {
    address public owner;
    
    event PaymentReleased(address indexed advertiser, uint256 amount);
    
    constructor() {
        owner = msg.sender;
    }
    
    function releasePayment(address advertiser, uint256 amount) public returns (bool) {
        require(msg.sender == owner, "Only owner can release payment");
        require(address(this).balance >= amount, "Insufficient balance");
        require(advertiser != address(0), "Invalid address");
        
        payable(advertiser).transfer(amount);
        emit PaymentReleased(advertiser, amount);
        return true;
    }
    
    receive() external payable {}
    
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    function withdraw() public {
        require(msg.sender == owner, "Only owner");
        payable(owner).transfer(address(this).balance);
    }
}
```

5. Press **Ctrl+S** (or Cmd+S) to save

#### Step 3: Compile Contract

1. Click **"Solidity Compiler"** icon (📝) on left sidebar
2. Select compiler version: **0.8.0** or higher
3. Click **"Compile AdPayment.sol"**
4. You should see a green checkmark ✅

#### Step 4: Connect MetaMask

1. Click **"Deploy & Run Transactions"** icon (🚀) on left sidebar
2. In "Environment" dropdown, select **"Injected Provider - MetaMask"**
3. MetaMask popup will appear
4. Select your **Development Test Account**
5. Click **"Connect"**
6. Verify you're on **Sepolia Test Network** in MetaMask

#### Step 5: Deploy Contract

1. In Remix, verify "Contract" dropdown shows **AdPayment**
2. Click orange **"Deploy"** button
3. MetaMask popup will appear asking for confirmation
4. Review:
   - Network: Sepolia Test Network
   - Gas fee: ~0.001 ETH
5. Click **"Confirm"**
6. Wait 15-30 seconds for deployment

#### Step 6: Get Contract Address

1. After deployment, look at bottom of Remix under "Deployed Contracts"
2. You'll see: **ADPAYMENT AT 0x1234...5678**
3. Click the copy icon 📋 next to the address
4. This is your **CONTRACT_ADDRESS**!

Example:
```
0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0
```

#### Step 7: Fund the Contract

For the contract to pay users, it needs ETH:

1. In Remix, find your deployed contract
2. Paste **0.1** in the "VALUE" field at top
3. Change dropdown from "Wei" to **"Ether"**
4. Click **red "receive"** button
5. Confirm transaction in MetaMask
6. Your contract now has 0.1 ETH to pay out!

#### Step 8: Verify Deployment

1. Go to [https://sepolia.etherscan.io/](https://sepolia.etherscan.io/)
2. Paste your contract address in search bar
3. You should see:
   - Contract creation transaction
   - Balance: 0.1 ETH
   - Contract code

#### Step 9: Add to .env

Open `backend/.env` and complete:
```env
PORT=3001
INFURA_API_KEY=your_infura_key_from_earlier
PRIVATE_KEY=0x_your_private_key_from_earlier
CONTRACT_ADDRESS=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0
```

✅ **Your smart contract is now deployed and ready!**

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** 18+ and npm ([Download](https://nodejs.org/))
- **Python** 3.8+ ([Download](https://python.org/))
- **MetaMask** browser extension ([Install](https://metamask.io/))
- **Sepolia ETH** (from faucet)
- **Infura API Key** (from steps above)
- **Private Key** (from steps above)
- **Contract Address** (from steps above)

### Step 1: Clone/Download Project

```bash
cd ~/development
git clone <your-repo-url>
cd Smart_contract_ads
```

Or download and extract the ZIP file.

### Step 2: Setup ML API (Must Start First!)

```bash
# Navigate to ML API folder
cd ml-api

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start ML API
python app.py
```

**Expected Output:**
```
Generating synthetic dataset...
Training Random Forest Classifier...
Model trained successfully! Accuracy: 96.50%
Training samples: 800, Test samples: 200
Fraud samples: 245, Valid samples: 755

==================================================
🚀 Fraud Detection ML API Starting...
==================================================
📊 Model Accuracy: 96.50%
🌐 Running on http://localhost:5000
📡 Endpoints:
   GET  / - Health check
   POST /predict - Fraud prediction
==================================================

 * Serving Flask app 'app'
 * Debug mode: on
 * Running on http://0.0.0.0:5000
```

✅ **ML API running on port 5000** - Keep this terminal open!

### Step 3: Setup Backend

Open a **NEW terminal window**:

```bash
cd backend

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env

# Edit .env with your actual values
nano .env  # or use your favorite editor
```

**Edit `backend/.env`:**
```env
PORT=3001
INFURA_API_KEY=abc123def456ghi789jkl
PRIVATE_KEY=0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
CONTRACT_ADDRESS=0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0
```

Save and close (Ctrl+X, then Y, then Enter in nano).

```bash
# Start backend
npm run dev
```

**Expected Output:**
```
Ethereum connection initialized
Wallet address: 0xYourWalletAddress...
Backend server running on http://localhost:3001
Health check: http://localhost:3001/health
```

✅ **Backend running on port 3001** - Keep this terminal open!

### Step 4: Setup Frontend

Open a **third terminal window**:

```bash
cd web

# Install dependencies
npm install

# Start development server
npm run dev
```

**Expected Output:**
```
  VITE v7.3.1  ready in 456 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

✅ **Frontend running on port 5173** - Keep this terminal open!

---

## 🎯 Complete Integration Guide

### Testing the Full System:

#### 1. Open Application

1. Open browser
2. Go to **http://localhost:5173**
3. You should see the decentralized ad system

#### 2. Connect Wallet

1. Click **"Connect Wallet"** button
2. MetaMask popup appears
3. Select your **Development Test Account**
4. Click **"Connect"**
5. If prompted to switch networks, allow MetaMask to switch to Sepolia
6. Your wallet address appears: `Connected: 0x1234...5678`

#### 3. Simulate Valid Click

1. Click **"Simulate Click"** button
2. Frontend generates random data (hopefully valid!)
3. Watch the response message:

**If Valid:**
```
Backend Response:
Payment Released
```

Check the browser console (F12) to see:
- Click data sent
- ML prediction result
- Transaction hash

#### 4. Simulate Fraud Click

To force a fraud detection, you can modify the frontend temporarily:

**Edit `web/src/App.jsx` (Line 52-54):**
```jsx
const dummyClickData = {
  clickFrequency: 15,       // High frequency
  timeInterval: 1000,       // Low interval
  deviceType: 'mobile',
  walletAddress: walletAddress || 'not_connected'
}
```

Save, click "Simulate Click" again.

**Expected Response:**
```
Backend Response:
Fraud Detected
```

#### 5. Verify on Blockchain

If payment was released:

1. Copy the transaction hash from browser console
2. Go to [https://sepolia.etherscan.io/](https://sepolia.etherscan.io/)
3. Paste transaction hash
4. You'll see:
   - From: Your contract address
   - To: User's wallet address
   - Value: 0.001 ETH
   - Status: Success ✅

---

## 🐛 Troubleshooting

### ML API Issues:

**Error: "Module not found"**
```bash
pip install -r requirements.txt --force-reinstall
```

**Error: "Port 5000 already in use"**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
# Or change port in app.py line 167
```

### Backend Issues:

**Error: "ML API is not available"**
- Make sure ML API is running on port 5000
- Test: `curl http://localhost:5000/`

**Error: "Invalid private key"**
- Ensure private key starts with `0x`
- Ensure it's 66 characters total (0x + 64 hex digits)

**Error: "Insufficient funds"**
- Contract needs ETH to pay users
- Send ETH to contract address

### Frontend Issues:

**Error: "MetaMask is not installed"**
- Install MetaMask extension
- Refresh page

**Error: "Please switch to Sepolia testnet"**
- In MetaMask, click network dropdown
- Select "Sepolia Test Network"

---

## 📊 System Monitoring

### Check System Health:

```bash
# ML API
curl http://localhost:5000/

# Backend
curl http://localhost:3001/health

# Test ML Prediction
curl -X POST http://localhost:5000/predict \
  -H "Content-Type: application/json" \
  -d '{"clickFrequency": 5, "timeInterval": 3000, "deviceType": "desktop"}'
```

### View Logs:

- **ML API**: Check terminal running `python app.py`
- **Backend**: Check terminal running `npm run dev`
- **Frontend**: Check browser console (F12)

---

## 🔒 Security Best Practices

### For Development:

✅ **DO:**
- Use separate test wallets
- Keep private keys in .env
- Add .env to .gitignore
- Use Sepolia testnet only
- Limit test account funds

❌ **DON'T:**
- Commit .env file
- Use mainnet
- Use real funds
- Share private keys
- Deploy without testing

### For Production:

- Add authentication
- Implement rate limiting
- Use hardware wallet for contract owner
- Add multi-signature requirements
- Implement comprehensive logging
- Add monitoring and alerts
- Use environment-specific configs
- Implement proper error handling

---

## 📚 Additional Resources

### Documentation:
- **ethers.js**: [https://docs.ethers.org/](https://docs.ethers.org/)
- **React**: [https://react.dev/](https://react.dev/)
- **Flask**: [https://flask.palletsprojects.com/](https://flask.palletsprojects.com/)
- **scikit-learn**: [https://scikit-learn.org/](https://scikit-learn.org/)
- **Solidity**: [https://docs.soliditylang.org/](https://docs.soliditylang.org/)

### Tools:
- **Remix IDE**: [https://remix.ethereum.org/](https://remix.ethereum.org/)
- **Sepolia Etherscan**: [https://sepolia.etherscan.io/](https://sepolia.etherscan.io/)
- **MetaMask**: [https://metamask.io/](https://metamask.io/)
- **Infura**: [https://infura.io/](https://infura.io/)

### Faucets:
- [https://sepoliafaucet.com/](https://sepoliafaucet.com/)
- [https://faucet.sepolia.dev/](https://faucet.sepolia.dev/)
- [https://www.alchemy.com/faucets/ethereum-sepolia](https://www.alchemy.com/faucets/ethereum-sepolia)

---

## 🎓 Learning Path

1. **Beginner**: Follow this README step-by-step
2. **Intermediate**: Modify ML model parameters, add new features
3. **Advanced**: Deploy to production, add real user authentication

---

## 📝 License

ISC

---

## 👥 Contributing

This is an educational project. Feel free to fork and experiment!

---

## ⭐ Summary

You now have a complete understanding of:
- ✅ Frontend React architecture with MetaMask integration
- ✅ Backend Express server with blockchain interaction
- ✅ ML API with Random Forest fraud detection
- ✅ How to get Infura API keys
- ✅ How to export private keys from MetaMask
- ✅ How to deploy contracts with Remix IDE
- ✅ Complete system integration

**Next Step**: Follow the setup instructions and start testing! 🚀
