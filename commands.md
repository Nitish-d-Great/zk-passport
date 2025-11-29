# ZK Age Proof Commands

## Compiling and Analyzing Circuit Files

### Age Verification

```bash
# Compile age verification circuit
circom circuits/age_verification.circom --r1cs --wasm --sym -o build/ -l node_modules

# Print circuit information
snarkjs r1cs info build/age_verification.r1cs

# Print constraints
snarkjs r1cs print build/age_verification.r1cs

# Picus constraint verification
racket picus.rkt ~/Desktop/ZKP\ Project/zk-age-proof/build/age_verification.r1cs
```

### Nationality Verification

```bash
# Compile nationality verification circuit
circom circuits/nationality_verification.circom --r1cs --wasm --sym -o build/

# Print circuit information
snarkjs r1cs info build/nationality_verification.r1cs

# Print constraints
snarkjs r1cs print build/nationality_verification.r1cs

# Picus constraint verification
racket picus.rkt ~/Desktop/ZKP\ Project/zk-age-proof/build/nationality_verification.r1cs
```

## Randomness and PowersOfTau

### Phase 1: Powers of Tau (Universal Setup)

```bash
# Start new ceremony (12 = 2^12 = 4096 constraints max)
snarkjs powersoftau new bn128 12 build/pot12_0000.ptau -v

# Contributing to ceremony
snarkjs powersoftau contribute build/pot12_0000.ptau build/pot12_0001.ptau --name="First contribution" -e="$(openssl rand -base64 20)" -v

# Preparing for phase 2
snarkjs powersoftau prepare phase2 build/pot12_0001.ptau build/pot12_final.ptau -v

# Verifying the ceremony
snarkjs powersoftau verify build/pot12_final.ptau
```

### Phase 2: Circuit Specific Setup

#### Age Verification

```bash
# Generate proving and verification keys for age verification
snarkjs groth16 setup build/age_verification.r1cs build/pot12_final.ptau keys/age_verification_0000.zkey

snarkjs zkey contribute keys/age_verification_0000.zkey keys/age_verification_final.zkey --name="Age contribution" -e="$(openssl rand -base64 20)" -v

# Verify the zkey
snarkjs zkey verify build/age_verification.r1cs build/pot12_final.ptau keys/age_verification_final.zkey

# Export age verification key
snarkjs zkey export verificationkey keys/age_verification_final.zkey  keys/age_verification_key.json
```

#### Nationality Verification

```bash
# Generate proving and verification keys for nationality verification
snarkjs groth16 setup build/nationality_verification.r1cs build/pot12_final.ptau keys/nationality_verification_0000.zkey

snarkjs zkey contribute keys/nationality_verification_0000.zkey keys/nationality_verification_final.zkey --name="Nationality contribution" -e="$(openssl rand -base64 20)" -v

# Verify the zkey
snarkjs zkey verify build/nationality_verification.r1cs build/pot12_final.ptau keys/nationality_verification_final.zkey

# Export nationality verification key
snarkjs zkey export verificationkey keys/nationality_verification_final.zkey  keys/nationality_verification_key.json
```

## Witness Generation and Proof

### Age Verification

```bash
# Calculate witness
node build/age_verification_js/generate_witness.js build/age_verification_js/age_verification.wasm inputs/age_proof_input.json build/age_verification_witness.wtns

# Generate proof using Groth16
snarkjs groth16 prove keys/age_verification_final.zkey build/age_verification_witness.wtns proofs/age_verification_proof.json proofs/age_verification_public.json

# Verify the proof
snarkjs groth16 verify keys/age_verification_key.json proofs/age_verification_public.json proofs/age_verification_proof.json
```

### Nationality Verification

```bash
# Calculate witness
node build/nationality_verification_js/generate_witness.js build/nationality_verification_js/nationality_verification.wasm inputs/nationality_proof_input.json build/nationality_verification_witness.wtns

# Generate proof using Groth16
snarkjs groth16 prove keys/nationality_verification_final.zkey build/nationality_verification_witness.wtns proofs/nationality_verification_proof.json proofs/nationality_verification_public.json

# Verify the proof
snarkjs groth16 verify keys/nationality_verification_key.json proofs/nationality_verification_public.json proofs/nationality_verification_proof.json
```
