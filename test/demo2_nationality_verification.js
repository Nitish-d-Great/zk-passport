const { generateNationalityProof, verifyNationalityProof } = require("../prover");

async function testNationalityVerification() {
    console.log("🧪 Testing Nationality Verification Circuit\n");

    // Test 1: Matching nationality (India = 356)
    console.log("Test 1: Matching Nationality (India = India)");
    const actualCountry = 356; // India
    const requiredCountry = 356; // India

    try {
        const { proof, publicSignals } = await generateNationalityProof(
            actualCountry,
            requiredCountry
        );

        console.log("✅ Proof generated successfully");
        console.log("Public Signals:", publicSignals);
        console.log(
            "  - isValidNationality:",
            publicSignals[0],
            publicSignals[0] === "1" ? "✅ (Match)" : "❌ (No Match)"
        );
        console.log("  - requiredCountryCode:", publicSignals[1]);

        const verified = await verifyNationalityProof(proof, publicSignals);
        console.log("Verification Result:", verified ? "✅ VALID" : "❌ INVALID");
        console.log("");
    } catch (error) {
        console.error("❌ Test 1 failed:", error.message);
    }

    // Test 2: Non-matching nationality (India vs USA)
    console.log("Test 2: Non-Matching Nationality (India vs USA)");
    const actualCountry2 = 356; // India
    const requiredCountry2 = 840; // USA

    try {
        const { proof, publicSignals } = await generateNationalityProof(
            actualCountry2,
            requiredCountry2
        );

        console.log("✅ Proof generated successfully");
        console.log("Public Signals:", publicSignals);
        console.log(
            "  - isValidNationality:",
            publicSignals[0],
            publicSignals[0] === "1" ? "✅ (Match)" : "❌ (No Match)"
        );
        console.log("  - requiredCountryCode:", publicSignals[1]);

        const verified = await verifyNationalityProof(proof, publicSignals);
        console.log("Verification Result:", verified ? "✅ VALID" : "❌ INVALID");
        console.log(
            "Note: Proof is cryptographically valid but isValidNationality = 0\n"
        );
    } catch (error) {
        console.error("❌ Test 2 failed:", error.message);
    }

    console.log("✅ All nationality verification tests completed!");
}

testNationalityVerification();
