# 🗳️ Secure Blockchain Voting System with Face Verification

A comprehensive, secure voting platform that combines blockchain technology with advanced facial recognition and liveness detection to ensure tamper-proof, identity-verified elections.

## 🏗️ Architecture Overview

This project consists of three interconnected components:

### 1. **Blockchain Voting dApp** (`blockchain-voting-dapp/`)
- **Ethereum Smart Contract**: Election.sol - Manages voting logic on-chain
- **Hardhat Framework**: Local development and testing environment
- **Vanilla JS Frontend**: Simple interface for casting votes via MetaMask

### 2. **Face Verification Backend** (`voting-face-backend-liveness/`)
- **ArcFace Recognition**: State-of-the-art facial recognition using InsightFace buffalo_l model
- **Liveness Detection**: Anti-spoofing measures using blink and head movement analysis
- **FastAPI Server**: REST API for enrollment and verification
- **SQLite Database**: Secure storage of voter facial embeddings

### 3. **Voter Portal Frontend** (`voting-frontend-next/`)
- **Next.js 14 Application**: Modern React-based user interface
- **Real-time Webcam Feed**: Live face capture for verification
- **TailwindCSS + ShadCN UI**: Beautiful, responsive design
- **Integration Layer**: Connects face verification to blockchain voting

## 🔐 Security Features

- **Blockchain Immutability**: Votes recorded on Ethereum blockchain
- **Facial Biometrics**: ArcFace provides 99.83% accuracy on LFW benchmark
- **Liveness Detection**: Prevents photo/video spoofing attacks
- **Decentralized**: No central authority can alter vote results
- **MetaMask Integration**: Secure wallet-based authentication

## 📋 Prerequisites

- **Node.js** (v16+)
- **Python** (v3.8+)
- **MetaMask Browser Extension**
- **Webcam** (for face verification)
- **Git**

## 🚀 Complete Setup Guide

### Step 1: Clone and Install Dependencies

```bash
# Install blockchain dApp dependencies
cd blockchain-voting-dapp
npm install

# Install frontend dependencies
cd ../voting-frontend-next
npm install

# Install backend dependencies
cd ../voting-face-backend-liveness
python -m venv env
# Windows:
env\Scripts\activate
# macOS/Linux:
# source env/bin/activate
pip install -r requirements.txt
```

### Step 2: Start the Face Verification Backend

```bash
cd voting-face-backend-liveness
# Activate virtual environment if not already
uvicorn app.main:app --reload
```

Backend will be available at: http://127.0.0.1:8000
API documentation: http://127.0.0.1:8000/docs

### Step 3: Configure and Start the Voter Portal

```bash
cd voting-frontend-next
# Create environment file
echo "NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000" > .env.local

# Start the frontend
npm run dev
```

Frontend will be available at: http://localhost:3000

### Step 4: Setup Blockchain Environment

```bash
cd blockchain-voting-dapp

# Start local Hardhat blockchain (Terminal 1)
npx hardhat node

# Deploy smart contract (Terminal 2)
npx hardhat run scripts/deploy.js --network localhost
```

Copy the deployed contract address from the deployment output.

### Step 5: Configure Blockchain Frontend

Update `blockchain-voting-dapp/frontend/src/contract-info.js`:

```javascript
const contractAddress = "YOUR_DEPLOYED_CONTRACT_ADDRESS";
const contractABI = [ /* Copy ABI from artifacts/contracts/Election.sol/Election.json */ ];
```

### Step 6: Connect MetaMask

1. Open MetaMask
2. Add Network:
   - Network Name: Hardhat Localhost
   - RPC URL: http://127.0.0.1:8545
   - Chain ID: 31337
   - Currency Symbol: ETH
3. Import an account using a private key from Hardhat node output

## 🎯 User Flow

1. **Voter Registration**: Admin enrolls voters with facial data via backend API
2. **Face Verification**: Voter uses webcam to verify identity through Next.js portal
3. **Blockchain Voting**: Upon successful verification, redirected to voting dApp
4. **Cast Vote**: Securely submit vote to Ethereum smart contract via MetaMask

## 🧪 Testing

### Smart Contract Tests
```bash
cd blockchain-voting-dapp
npx hardhat test
```

### API Testing
Visit http://127.0.0.1:8000/docs for interactive API documentation

## 📁 Project Structure

```
main-project/
├── blockchain-voting-dapp/          # Ethereum voting smart contract
│   ├── contracts/Election.sol
│   ├── scripts/deploy.js
│   ├── test/
│   └── frontend/                    # Vanilla JS voting interface
├── voting-face-backend-liveness/    # Python face recognition API
│   ├── app/
│   │   ├── face_engine.py          # ArcFace implementation
│   │   ├── liveness.py             # Anti-spoofing detection
│   │   ├── main.py                 # FastAPI routes
│   │   └── database.py             # SQLite voter storage
│   └── requirements.txt
└── voting-frontend-next/            # Next.js verification portal
    ├── app/
    │   ├── page.tsx                # Landing
    │   ├── verify/page.tsx         # Face verification
    │   └── vote/page.tsx           # Voting redirect
    ├── components/VerifyForm.tsx   # Webcam component
    └── package.json
```

## 🔧 API Endpoints

### Face Verification Backend

- `POST /enroll` - Register voter with facial data
- `POST /verify` - Verify voter identity and liveness

### Blockchain Smart Contract

- `addCandidate(string)` - Add voting candidate
- `vote(uint)` - Cast vote for candidate
- `getVotes(uint)` - Get candidate vote count

## 🛡️ Security Considerations

- **Face Embeddings**: Stored securely in database, never transmitted in plain text
- **Liveness Threshold**: Configurable spoof detection (default: 0.30)
- **Similarity Threshold**: Face matching sensitivity (default: 0.35)
- **Blockchain Gas**: Voting transactions require ETH for gas fees
- **Private Keys**: Never store or log private keys in production

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **InsightFace**: For the ArcFace implementation
- **Hardhat**: Ethereum development environment
- **Next.js**: React framework
- **FastAPI**: Python web framework
- **MetaMask**: Web3 wallet integration

---

**Built with ❤️ for secure, accessible democracy**