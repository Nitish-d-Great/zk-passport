const express = require("express");
const path = require("path");
const {
  generateAgeProof,
  verifyAgeProof,
  generateNationalityProof,
  verifyNationalityProof
} = require("./prover");

const app = express();

app.use(express.json());
app.use(express.static("public"));

// POST: Generate proof
app.post("/generate-proof", async (req, res) => {
  try {
    const { birthYear, birthMonth, birthDay, minAge } = req.body;

    const birthDate = {
      year: parseInt(birthYear),
      month: parseInt(birthMonth),
      day: parseInt(birthDay)
    };

    const currentDate = {
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      day: new Date().getDate()
    };

    const { proof, publicSignals } = await generateAgeProof(
      birthDate,
      currentDate,
      parseInt(minAge)
    );

    res.json({ proof, publicSignals, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message, success: false });
  }
});

// POST: Verify proof
app.post("/verify-proof", async (req, res) => {
  try {
    const { proof, publicSignals } = req.body;
    console.log("Received Public Signals:", publicSignals);
    const verified = await verifyAgeProof(proof, publicSignals);

    // 1. Cryptographic Check
    if (!verified) {
      return res.json({ verified: false, error: "Invalid proof signature", success: false });
    }

    // 2. Result Check (isOldEnough must be 1)
    // publicSignals[0] is the output signal
    if (publicSignals[0].toString() !== "1") {
      return res.json({ verified: true, error: "Proof is valid, but user is not old enough", success: false });
    }

    // 3. Context Check (minAge must be valid)
    // publicSignals order: [isOldEnough, currentYear, currentMonth, currentDay, minAge]
    // So minAge is at index 4
    const proofMinAge = parseInt(publicSignals[4]);
    if (isNaN(proofMinAge) || proofMinAge < 1) {
      return res.json({ verified: true, error: "Invalid minAge in proof", success: false });
    }

    res.json({ verified: true, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message, success: false });
  }
});

// POST: Generate nationality proof
app.post("/generate-nationality-proof", async (req, res) => {
  try {
    const { actualCountryCode, requiredCountryCode } = req.body;

    const { proof, publicSignals } = await generateNationalityProof(
      actualCountryCode,
      requiredCountryCode
    );

    res.json({ proof, publicSignals, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message, success: false });
  }
});

// POST: Verify nationality proof
app.post("/verify-nationality-proof", async (req, res) => {
  try {
    const { proof, publicSignals } = req.body;
    console.log("Received Nationality Public Signals:", publicSignals);
    const verified = await verifyNationalityProof(proof, publicSignals);

    // 1. Cryptographic Check
    if (!verified) {
      return res.json({ verified: false, error: "Invalid proof signature", success: false });
    }

    // 2. Result Check (isValidNationality must be 1)
    // publicSignals[0] is the output signal
    if (publicSignals[0].toString() !== "1") {
      return res.json({ verified: true, error: "Proof is valid, but nationality does not match", success: false });
    }

    // 3. Context Check (requiredCountryCode must be valid)
    // publicSignals order: [isValidNationality, requiredCountryCode]
    const proofCountryCode = parseInt(publicSignals[1]);
    if (isNaN(proofCountryCode) || proofCountryCode < 1) {
      return res.json({ verified: true, error: "Invalid country code in proof", success: false });
    }

    res.json({ verified: true, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message, success: false });
  }
});

// GET: Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});
