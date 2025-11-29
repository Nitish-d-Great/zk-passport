#!/bin/bash
set -e

# Create directories if they don't exist
mkdir -p build
mkdir -p keys
mkdir -p proofs

echo "--- Starting Circuit Setup ---"

# 1. Compile Circuits
echo "Compiling Age Verification Circuit..."
circom circuits/age_verification.circom --r1cs --wasm --sym -o build/

echo "Compiling Nationality Verification Circuit..."
circom circuits/nationality_verification.circom --r1cs --wasm --sym -o build/

# 2. Phase 1: Powers of Tau (Universal Setup)
# We check if it already exists to save time, but since build is empty, we run it.
if [ ! -f "build/pot12_final.ptau" ]; then
    echo "Starting Powers of Tau (Phase 1)..."
    snarkjs powersoftau new bn128 12 build/pot12_0000.ptau -v
    snarkjs powersoftau contribute build/pot12_0000.ptau build/pot12_0001.ptau --name="First contribution" -e="$(openssl rand -base64 20)" -v
    snarkjs powersoftau prepare phase2 build/pot12_0001.ptau build/pot12_final.ptau -v
else
    echo "Powers of Tau file found, skipping Phase 1..."
fi

# 3. Phase 2: Age Verification Setup
echo "Setting up Age Verification Keys..."
snarkjs groth16 setup build/age_verification.r1cs build/pot12_final.ptau keys/age_verification_0000.zkey
snarkjs zkey contribute keys/age_verification_0000.zkey keys/age_verification_final.zkey --name="Age contribution" -e="$(openssl rand -base64 20)" -v
snarkjs zkey verify build/age_verification.r1cs build/pot12_final.ptau keys/age_verification_final.zkey
# Export key with specific name
snarkjs zkey export verificationkey keys/age_verification_final.zkey keys/age_verification_key.json

# 4. Phase 2: Nationality Verification Setup
echo "Setting up Nationality Verification Keys..."
snarkjs groth16 setup build/nationality_verification.r1cs build/pot12_final.ptau keys/nationality_verification_0000.zkey
snarkjs zkey contribute keys/nationality_verification_0000.zkey keys/nationality_verification_final.zkey --name="Nationality contribution" -e="$(openssl rand -base64 20)" -v
snarkjs zkey verify build/nationality_verification.r1cs build/pot12_final.ptau keys/nationality_verification_final.zkey
# Export key with specific name
snarkjs zkey export verificationkey keys/nationality_verification_final.zkey keys/nationality_verification_key.json

echo "--- Setup Complete! ---"
echo "Keys are in 'keys/' directory."
echo "WASM files are in 'build/' directory."
