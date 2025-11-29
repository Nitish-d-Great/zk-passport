# ZK-Passport: Privacy-Preserving Age & Nationality Verification

[![Circom](https://img.shields.io/badge/Circom-2.0.0-blue)](https://docs.circom.io/)
[![SnarkJS](https://img.shields.io/badge/SnarkJS-latest-green)](https://github.com/iden3/snarkjs)
[![Picus](https://img.shields.io/badge/Picus-Verified-orange)](https://veridise.com/picus)
[![Groth16](https://img.shields.io/badge/Protocol-Groth16-purple)](https://docs.pantherprotocol.io/docs/learn/cryptographic-primitives/zk-snarks/groth16)

_Prove you're over 18 or from a specific country without revealing your date of birth or passport details._ This project implements a complete zero-knowledge proof (ZKP) system using Circom, SnarkJS, and the Groth16 zkSNARK protocol.

## 🎯 Project Overview

Traditional age verification requires showing your full ID (name, DOB, passport number) to prove you're over 18. **ZK-Passport solves this** by generating a "magical proof" that convinces verifiers you're eligible _without revealing any personal data_.

### Real-World Problem Solved

**Bartender**: "Show me ID to prove you're 18+"

**You**: "Here's proof I'm 18+ 🪄" (No DOB shown)

**Bartender**: "Verified! Come in." ✓

**Key Features:**

- ✅ **Age Verification:** Prove age ≥ 18 without revealing DOB
- ✅ **Nationality Verification:** Prove citizenship without showing passport
- ✅ **Privacy Guaranteed:** Zero-knowledge properties enforced
- ✅ **Production Ready:** Groth16 zkSNARK protocol (used by Zcash, Ethereum)
- ✅ **Day-Level Precision:** Correctly handles exact birthday calculations
- ✅ **Dynamic Age Requirements:** Support for different minimum ages (18, 21, etc.)

**For Project Demo please watch the Demo Video:**

[![Project Demo Video](https://img.youtube.com/vi/t4Zso3tFtTU/mqdefault.jpg)](https://youtu.be/t4Zso3tFtTU)

## 🚀 Quick Start

### Prerequisites

- Node.js (v14+)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/justAbhinav/zk-age-proof.git
cd zk-passport

# Install dependencies
npm install
```

### Circuit Setup

Before running the server or demos, you need to compile the circuits and generate the trusted setup keys. We provide a helper script for this:

```bash
# Make the script executable
chmod +x setup_circuits.sh

# Run the setup script
./setup_circuits.sh
```

This script will:

1. Compile both `age_verification` and `nationality_verification` circuits.
2. Run the Powers of Tau ceremony (Phase 1).
3. Generate and verify the proving/verification keys (Phase 2).

### Running the Server

```bash
# Start the API server
npm start
# Server runs on http://localhost:3000
```

### Running Demos

We provide 3 comprehensive demo scripts for presentations:

```bash
# Demo 1: Basic Age Verification
npm run demo1

# Demo 2: Edge Cases (Birthday Precision)
npm run demo2

# Demo 3: Security Features
npm run demo3

# Run all demos sequentially
# Run all demos sequentially
npm run demo:all
```

### Manual Circuit Operations

For a detailed list of all commands used for circuit compilation, trusted setup, and proof generation, please refer to:

👉 **[commands.md](commands.md)**

### Using the Web Interface

1. Start the server: `npm start`
2. Open your browser to `http://localhost:3000`
3. Select your birth date using the calendar picker
4. Set minimum age requirement (default: 18)
5. Click "Generate Proof" to create a zero-knowledge proof
6. Click "Verify Proof" to validate the proof

## 🛠 Technology Stack

| Tool           | Purpose                       | Why We Chose It                                    |
| -------------- | ----------------------------- | -------------------------------------------------- |
| **Circom 2.0** | Circuit design language       | High-level syntax for ZK constraints               |
| **SnarkJS**    | Proof generation/verification | Industry-standard Groth16 implementation           |
| **Groth16**    | zkSNARK protocol              | Smallest proofs (3 elements), fastest verification |
| **Express**    | Web server                    | Simple, fast API for proof generation/verification |

## 🔬 How It Works

The system uses **Groth16 zkSNARKs** to prove age eligibility without revealing birth dates:

### Circuit Logic

The age verification circuit (`circuits/age_verification.circom`) uses date-to-integer comparison:

```circom
// Convert dates to YYYYMMDD integers for comparison
limitDate = (birthYear + minAge) * 10000 + birthMonth * 100 + birthDay
currentDate = currentYear * 10000 + currentMonth * 100 + currentDay

// Check if current date >= limit date
// Check if current date >= limit date
isOldEnough = (currentDate >= limitDate) ? 1 : 0
```

### Theoretical Background

This project leverages the **Groth16** proving system, a popular zk-SNARK (Zero-Knowledge Succinct Non-Interactive Argument of Knowledge) protocol.

#### Core Properties

1.  **Completeness**: If the user is truly over 18, the verifier will always be convinced by the proof.
2.  **Soundness**: If the user is _not_ over 18, they cannot forge a valid proof (except with negligible probability).
3.  **Zero-Knowledge**: The proof reveals _nothing_ about the user's actual birth date, only that it satisfies the condition.

#### The Trusted Setup

Groth16 requires a one-time "trusted setup" ceremony to generate the proving and verification keys.

- **Phase 1 (Powers of Tau)**: Universal setup, can be reused for any circuit.
- **Phase 2**: Circuit-specific setup.
- **Toxic Waste**: The random values used in the setup must be destroyed. If leaked, they could be used to forge fake proofs. Our `setup_circuits.sh` handles this process for development.

### Verification Flow

1. **Generate Proof** (Client):

   - User provides birth date (private)
   - System generates cryptographic proof using circuit + proving key
   - Public signals include: `[isOldEnough, currentYear, currentMonth, currentDay, minAge]`

2. **Verify Proof** (Server):
   - Server receives proof + public signals
   - Validates cryptographic correctness (using verification key)
   - Checks `isOldEnough === 1`
   - Validates `minAge` is within acceptable range

## 📁 Project Structure

```
zk-age-proof/
├── circuits/               # Circom circuit definitions
│   ├── age_verification.circom
│   └── nationality_verification.circom
├── build/                  # Compiled circuits (WASM + R1CS)
├── keys/                   # Trusted setup keys
│   ├── age_verification_final.zkey
│   └── verification_key.json
├── public/                 # Frontend web interface
│   └── index.html
├── test/                   # Demo scripts
│   ├── demo1_basic_verification.js
│   ├── demo2_edge_cases.js
│   └── demo3_security_features.js
├── server.js              # Express API server
└── prover.js              # Proof generation/verification logic
```

## 🧪 Demo Scripts

### Demo 1: Basic Age Verification

Demonstrates the core functionality with a simple scenario of a 25-year-old proving they're over 18.

### Demo 2: Edge Cases

Tests day-level precision:

- Exact birthday (18 years old today) → PASS
- One day before birthday (17 years, 364 days) → FAIL
- One day after birthday (18 years, 1 day) → PASS

### Demo 3: Security Features

Validates security mechanisms:

- Rejecting underage users (even with valid proofs)
- Supporting dynamic minimum ages (18, 21, etc.)
- Preventing invalid proofs

## 🔐 Security Features

- **Three-Layer Verification:**

  1. Cryptographic proof validity (Groth16)
  2. Age requirement check (`isOldEnough === 1`)
  3. Context validation (valid `minAge`)

- **Type-Safe:** Handles both string and number inputs robustly
- **Dynamic Age Support:** Not hardcoded to 18+ only
- **Input Validation:** Frontend validates dates and age ranges

## 📚 Learning Outcomes

- Zero-knowledge proof construction
- Circuit optimization techniques
- zkSNARK protocol implementation (Groth16)
- Trusted setup ceremony
- Web-based ZKP applications

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

ISC License

## 👨‍💻 Author

- Abhinav Singh
- Nitish Gupta
- Yash Gupta

## 🔗 Links

- [GitHub Repository](https://github.com/justAbhinav/zk-age-proof)
- [Report Issues](https://github.com/justAbhinav/zk-age-proof/issues)
