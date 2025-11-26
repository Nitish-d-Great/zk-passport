const snarkjs = require("snarkjs");
const fs = require("fs");

async function generateAgeProof(birthDate, currentDate, minAge) {
  const input = {
    birthYear: birthDate.year,
    birthMonth: birthDate.month,
    birthDay: birthDate.day,
    currentYear: currentDate.year,
    currentMonth: currentDate.month,
    currentDay: currentDate.day,
    minAge: minAge,
  };

  const { proof, publicSignals } = await snarkjs.groth16.fullProve(
    input,
    "build/age_verification_js/age_verification.wasm",
    "keys/age_verification_final.zkey"
  );

  return { proof, publicSignals };
}

async function verifyAgeProof(proof, publicSignals) {
  const verificationKey = JSON.parse(
    fs.readFileSync("keys/verification_key.json")
  );

  const verified = await snarkjs.groth16.verify(
    verificationKey,
    publicSignals,
    proof
  );

  return verified;
}

module.exports = { generateAgeProof, verifyAgeProof };
