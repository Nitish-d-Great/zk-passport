const express = require("express");
const { generateAgeProof, verifyAgeProof } = require("./prover");

const app = express();
app.use(express.json());

app.post("/generate-proof", async (req, res) => {
  try {
    const { birthDate, minAge } = req.body;
    const currentDate = new Date();

    const { proof, publicSignals } = await generateAgeProof(
      birthDate,
      {
        year: currentDate.getFullYear(),
        month: currentDate.getMonth() + 1,
        day: currentDate.getDate(),
      },
      minAge
    );

    res.json({ proof, publicSignals });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/verify-proof", async (req, res) => {
  try {
    const { proof, publicSignals } = req.body;
    const verified = await verifyAgeProof(proof, publicSignals);

    res.json({ verified });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
