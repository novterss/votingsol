# 🗳️ VotingSol: Decentralized Voting dApp

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![ethers.js](https://img.shields.io/badge/ethers.js_v6-2535A0?style=for-the-badge&logo=ethereum&logoColor=white)
![Solidity](https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white)

A web front end for a voting smart contract on Ethereum. Connect MetaMask, load a
deployed contract by address, and vote for a candidate on-chain. The results are
read directly from the blockchain.

เว็บแอปสำหรับโหวตผ่าน Smart Contract บน Ethereum เชื่อมต่อ MetaMask
ใส่ที่อยู่สัญญาที่ deploy แล้ว จากนั้นโหวตและดูผลคะแนนจากบล็อกเชนได้โดยตรง

## ✨ Features

- **Wallet connection** with MetaMask (`BrowserProvider` from ethers v6)
- **Load any deployed contract** by pasting its address
- **Admin controls**: start and end the vote (`Created → Voting → Ended`)
- **Live results**: candidate list and vote totals read from the contract
- **Error and status messages** for failed transactions or a wrong contract address

## 📜 Contract interface

The app expects a contract with these functions:

```solidity
function startVote() public;
function endVote() public;
function candidateCount() public view returns (uint256);
function candidateList(uint256) public view returns (string memory);
function voteForCandidate(string memory candidate) public;
function totalVotesFor(string memory candidate) public view returns (uint256);
function state() public view returns (uint8); // 0 Created, 1 Voting, 2 Ended
```

## 🚀 Getting started

Requirements: Node.js 20+ and the MetaMask browser extension.

```bash
git clone https://github.com/novterss/votingsol.git
cd votingsol
npm install
npm run dev
```

1. Deploy the voting contract (for example with Remix IDE on a test network).
2. Open the app, paste the contract address, and click **Connect to Contract**.
3. Start the vote under **Admin Controls**, then vote from any account.

| Script | What it does |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Lint with Oxlint |
| `npm run preview` | Preview the production build |

## 🔗 Related

- [finalmon](https://github.com/novterss/finalmon): Escrow smart contract and storefront (CSC445 final project)

---

Made by [novterss](https://github.com/novterss)
