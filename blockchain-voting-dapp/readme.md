# 🗳️ Blockchain Voting dApp

A decentralized voting application built on the Ethereum blockchain. This project uses **Hardhat** for local smart contract development and testing, and a simple **vanilla JavaScript frontend** to interact with the smart contract via **MetaMask**.

---

## 📋 Prerequisites

Before you begin, make sure you have the following installed:

- [Node.js](https://nodejs.org/) (includes `npm`)
- A browser with the [MetaMask](https://metamask.io/) extension installed
- [Visual Studio Code](https://code.visualstudio.com/) (optional, but recommended)

---

## 🚀 Step-by-Step Setup & Run

### 1. Install Dependencies

Open your terminal in the root directory and run:

```bash
npm install
```

---

### 2. Start the Local Blockchain (Hardhat Node)

Start a local Hardhat blockchain in one terminal:

```bash
npx hardhat node
```

> This will simulate a local Ethereum network and generate 20 funded test accounts.

Keep this terminal running — it's your local blockchain backend.

---

### 3. Deploy the Smart Contract

In a **new terminal**, deploy the `Election` smart contract:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

After deployment, **copy the contract address** printed in the terminal — you'll need it for the frontend setup.

---

### 4. Configure the Frontend

You need to update the frontend with:

- The deployed **contract address**
- The **ABI** (Application Binary Interface) of the smart contract

#### ✏️ Update `contract-info.js`

Go to: `frontend/src/contract-info.js`

```js
const contractAddress = "PASTE_YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE";
const contractABI = [ /* PASTE_THE_ABI_ARRAY_HERE */ ];
```

- ✅ The contract address comes from step 3.
- ✅ The ABI can be found in:
  ```
  artifacts/contracts/Election.sol/Election.json
  ```
  Copy the value of the `"abi"` key from this JSON.

---

### 5. Run the Frontend

The frontend is a static HTML + JS site.

#### Option A: Using Live Server in VS Code

1. Install the **Live Server** extension in VS Code.
2. Right-click on `frontend/index.html`
3. Choose **"Open with Live Server"**

Your browser will open the dApp — ready to interact!

---

### 6. Connect MetaMask to Local Hardhat Network

#### Add the Hardhat Network:

1. Open MetaMask
2. Click the network dropdown > **"Add network manually"**
3. Use these settings:

```
Network Name: Hardhat Localhost  
New RPC URL: http://127.0.0.1:8545  
Chain ID: 31337  
Currency Symbol: ETH  
```

#### Import a Test Account:

1. Go back to the terminal where `npx hardhat node` is running
2. Copy the **Private Key** of one of the accounts (e.g., Account #0)
3. In MetaMask, click the profile icon > **Import account**
4. Paste the private key

You can now interact with the dApp using real accounts on a fake blockchain! 🎉

---

## ✅ Running Tests

To run automated tests for the smart contract:

```bash
npx hardhat test
```

---

## 📁 Project Structure

```
Blockchain-Voting-dApp/
├── contracts/
│   └── Election.sol
├── scripts/
│   └── deploy.js
├── test/
│   └── election-test.js
├── frontend/
│   ├── index.html
│   ├── app.js
│   └── src/
│       └── contract-info.js
├── hardhat.config.js
├── package.json
└── README.md
```

---

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).

---

## 🙌 Acknowledgements

- [Hardhat](https://hardhat.org/)
- [MetaMask](https://metamask.io/)
- Ethereum community

---

> Built with ❤️ to showcase the power of decentralized voting on the blockchain.
```

