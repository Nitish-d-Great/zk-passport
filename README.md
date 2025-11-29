# ZK-Passport: Privacy-Preserving Age & Nationality Verification

[![Circom](https://img.shields.io/badge/Circom-2.0.0-blue)](https://docs.circom.io/)
[![SnarkJS](https://img.shields.io/badge/SnarkJS-latest-green)](https://github.com/iden3/snarkjs)
[![Picus](https://img.shields.io/badge/Picus-Verified-orange)](https://veridise.com/picus)
[![Groth16](https://img.shields.io/badge/Protocol-Groth16-purple)](https://docs.pantherprotocol.io/docs/learn/cryptographic-primitives/zk-snarks/groth16)

*Prove you're over 18 (or any particular minimumAge) or from a specific country without revealing your date of birth or passport details.* This project implements a complete zero-knowledge proof (ZKP) system using Circom, SnarkJS, and Picus as required by the academic project specifications.

## 🎯 Project Overview

Traditional age verification requires showing your full ID (name, DOB, passport number) to prove you're over 18. *ZK-Passport solves this* by generating a "magical proof" that convinces verifiers you're eligible *without revealing any personal data*.

### Real-World Problem Solved
Bartender: "Show me ID to prove you're 18+"

You: "Here's proof I'm 18+ 🪄" (No DOB shown)

Bartender: "Verified! Come in." ✓


*Key Features:*
- ✅ *Age Verification:* Prove age ≥ 18 without revealing DOB
- ✅ *Nationality Verification:* Prove citizenship without showing passport (By proving valid passport number)
- ✅ *Privacy Guaranteed:* Zero-knowledge properties enforced
- ✅ *Formally Verified:* Picus ensures circuit soundness
- ✅ *Production Ready:* Groth16 zkSNARK protocol (used by Zcash, Ethereum)

## 🛠 Technology Stack

| Tool | Purpose | Why We Chose It |
|------|---------|-----------------|
| *Circom 2.0* | Circuit design language | High-level syntax for ZK constraints[web:88] |
| *SnarkJS* | Proof generation/verification | Industry-standard Groth16 implementation |
| *Picus* | Formal verification | Detects under-constrained circuit bugs |
| *Groth16* | zkSNARK protocol | Smallest proofs (3 elements), fastest verification |

## 🔬 How Groth16 zkSNARK Works (Simple Explanation)

Groth16 (2016, Jens Groth) is a *pairing-based zkSNARK* that proves computations without revealing inputs. Here's the workflow:

### 1. *The Bartender Analogy*
You (Prover): "I'm over 18"
Bartender (Verifier): "Prove it without showing ID"
Magic Proof: "🪄 Verified: Age ≥ 18" (DOB hidden)


### 2. *Four Simple Steps*
Write Rule: "If (birthDate - currentDate) ≥ minimumAge → over_minimumAge" [Can externally assign the value of minimumAge as per requirement]
Create Keys: Secret numbers → Proving Key + Verification Key → DESTROY secrets
Generate Proof: Birth date + randomness + Proving Key = Magic Proof
Verify: Magic Proof + public date → Instant check (✓/✗)


### 3. *The Core Verification Equation*
Groth16 verifies this equation using *bilinear pairings* on elliptic curves:

e(A, B) = e(α, β) + e(L̄, γ) + e(C, δ)


*What each term means:*
- A, B, C: Proof elements (contain encrypted witness)
- α, β, γ, δ: Secret setup parameters (destroyed after use)
- L̄: Public inputs (current date, min age)
- e(·,·): Bilinear pairing (efficient crypto primitive)

*Why it works:* If the equation holds, your birth date satisfied the age circuit. Destroyed secrets make forgery impossible.

### 4. *Three Zero-Knowledge Properties*

| Property | Meaning | How Groth16 Achieves It |
|----------|---------|------------------------|
| *Completeness* | Honest provers always succeed | Algebraic correctness of pairings. |
| *Soundness* | Liars cannot forge proofs | Secret parameters destroyed (Schwartz-Zippel) |
| *Zero-Knowledge* | No info leaks beyond statement | Random r, s blinds witness in proof |

*Proof Size:* 3 elliptic curve points

*Verification complexity:* 3 pairings


*Circuit Inputs:*
- *Private:* birthYear, birthMonth, birthDay
- *Public:* currentYear=2025, currentMonth=11, currentDay=27, minAge=18
- *Output:* isOldEnough = 1 (if true)


*Learning Outcomes:*
- Zero-knowledge proof construction
- Circuit optimization techniques
- Formal verification methodologies
- zkSNARK protocol implementation
