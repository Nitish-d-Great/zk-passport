const snarkjs = require("snarkjs");
const fs = require("fs");
const path = require("path");

// Helper to get absolute path
const getPath = (relativePath) => path.join(__dirname, relativePath);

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
    getPath("build/age_verification_js/age_verification.wasm"),
    getPath("keys/age_verification_final.zkey")
  );

  return { proof, publicSignals };
}

async function verifyAgeProof(proof, publicSignals) {
  const verificationKey = JSON.parse(
    fs.readFileSync(getPath("keys/age_verification_key.json"))
  );

  const verified = await snarkjs.groth16.verify(
    verificationKey,
    publicSignals,
    proof
  );

  return verified;
}

async function generateNationalityProof(actualCountryCode, requiredCountryCode) {
  const input = {
    actualCountryCode: parseInt(actualCountryCode),
    requiredCountryCode: parseInt(requiredCountryCode),
  };

  const { proof, publicSignals } = await snarkjs.groth16.fullProve(
    input,
    getPath("build/nationality_verification_js/nationality_verification.wasm"),
    getPath("keys/nationality_verification_final.zkey")
  );

  return { proof, publicSignals };
}

async function verifyNationalityProof(proof, publicSignals) {
  const verificationKey = JSON.parse(
    fs.readFileSync(getPath("keys/nationality_verification_key.json"))
  );

  const verified = await snarkjs.groth16.verify(
    verificationKey,
    publicSignals,
    proof
  );

  return verified;
}

module.exports = {
  generateAgeProof,
  verifyAgeProof,
  generateNationalityProof,
  verifyNationalityProof
};
