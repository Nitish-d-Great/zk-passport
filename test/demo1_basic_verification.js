/**
 * DEMO 1: Basic Age Verification
 * 
 * Demonstrates the core functionality of the ZK age verification system.
 * Shows how a user can prove they are over 18 without revealing their exact birth date.
 */

const snarkjs = require("snarkjs");
const axios = require("axios");

async function demo1_basic_verification() {
    console.log("=".repeat(60));
    console.log("DEMO 1: Basic Age Verification");
    console.log("=".repeat(60));
    console.log();

    // Scenario: Alice was born on January 15, 2000 (Age: 25)
    // She wants to prove she's over 18 to access an age-restricted service

    console.log("📋 Scenario:");
    console.log("  User: Alice");
    console.log("  Birth Date: January 15, 2000 (PRIVATE - kept secret)");
    console.log("  Current Date: November 29, 2025");
    console.log("  Requirement: Must be 18 or older");
    console.log();

    const birthDate = { year: 2000, month: 1, day: 15 };
    const currentDate = { year: 2025, month: 11, day: 29 };
    const minAge = 18;

    try {
        // Step 1: Generate Proof
        console.log("🔐 Step 1: Generating Zero-Knowledge Proof...");
        const startTime = Date.now();

        const { proof, publicSignals } = await snarkjs.groth16.fullProve(
            {
                birthYear: birthDate.year,
                birthMonth: birthDate.month,
                birthDay: birthDate.day,
                currentYear: currentDate.year,
                currentMonth: currentDate.month,
                currentDay: currentDate.day,
                minAge: minAge
            },
            "build/age_verification_js/age_verification.wasm",
            "keys/age_verification_final.zkey"
        );

        const proofTime = Date.now() - startTime;
        console.log(`  ✅ Proof generated in ${proofTime}ms`);
        console.log();

        // Step 2: Show Public Signals
        console.log("📊 Step 2: Public Information (Visible to Verifier):");
        console.log(`  Is Old Enough: ${publicSignals[0]} (1 = Yes, 0 = No)`);
        console.log(`  Current Date: ${publicSignals[1]}-${publicSignals[2]}-${publicSignals[3]}`);
        console.log(`  Min Age Required: ${publicSignals[4]}`);
        console.log("  ⚠️  Birth Date: NOT REVEALED (Zero-Knowledge!)");
        console.log();

        // Step 3: Verify Proof
        console.log("🔍 Step 3: Verifying Proof with Server...");
        const response = await axios.post("http://localhost:3000/verify-proof", {
            proof,
            publicSignals
        });

        if (response.data.success && response.data.verified) {
            console.log("  ✅ VERIFICATION SUCCESSFUL!");
            console.log("  Alice can access the service WITHOUT revealing her exact birth date.");
        } else {
            console.log("  ❌ VERIFICATION FAILED!");
            console.log(`  Error: ${response.data.error || "Unknown error"}`);
        }

    } catch (error) {
        console.error("❌ Demo failed:", error.message);
        if (error.response) {
            console.error("Server response:", error.response.data);
        }
    }

    console.log();
    console.log("=".repeat(60));
    console.log("Demo 1 Complete");
    console.log("=".repeat(60));
}

// Run the demo
demo1_basic_verification();
