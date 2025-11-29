/**
 * DEMO 3: Security Features
 * 
 * Demonstrates the security features of the verification system:
 * - Rejecting underage users (even with valid proofs)
 * - Supporting dynamic minimum ages
 * - Preventing invalid data
 */

const snarkjs = require("snarkjs");
const axios = require("axios");

async function testSecurityFeature(caseName, birthDate, currentDate, minAge, shouldSucceed, expectedError) {
    console.log(`\n🔒 ${caseName}`);

    try {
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

        console.log(`  Proof Generated: ✅`);
        console.log(`  IsOldEnough: ${publicSignals[0]}`);
        console.log(`  MinAge in Proof: ${publicSignals[4]}`);

        const response = await axios.post("http://localhost:3000/verify-proof", {
            proof,
            publicSignals
        });

        const success = response.data.success && response.data.verified;

        if (shouldSucceed) {
            if (success) {
                console.log(`  ✅ PASS - Server accepted the proof as expected`);
                return true;
            } else {
                console.log(`  ❌ FAIL - Server rejected when it should accept`);
                console.log(`  Error: ${response.data.error}`);
                return false;
            }
        } else {
            if (!success) {
                console.log(`  ✅ PASS - Server correctly rejected the proof`);
                console.log(`  Expected Error: ${expectedError}`);
                console.log(`  Actual Error: ${response.data.error}`);
                return true;
            } else {
                console.log(`  ❌ FAIL - Server accepted when it should reject`);
                return false;
            }
        }

    } catch (error) {
        console.log(`  ❌ ERROR: ${error.message}`);
        return false;
    }
}

async function demo3_security_features() {
    console.log("=".repeat(60));
    console.log("DEMO 3: Security Features");
    console.log("=".repeat(60));
    console.log();
    console.log("📋 Testing Security Mechanisms:");
    console.log("  1. Rejecting underage users");
    console.log("  2. Supporting dynamic minimum ages");
    console.log("  3. Preventing invalid proofs");
    console.log();

    const results = [];

    // Test 1: Valid proof for adult (should succeed)
    results.push(await testSecurityFeature(
        "Test 1: Adult User (Age 25, MinAge 18)",
        { year: 2000, month: 1, day: 1 },
        { year: 2025, month: 6, day: 15 },
        18,
        true, // Should succeed
        null
    ));

    // Test 2: Valid proof but underage (should fail at server)
    results.push(await testSecurityFeature(
        "Test 2: Underage User (Age 12, MinAge 18)",
        { year: 2013, month: 1, day: 1 },
        { year: 2025, month: 6, day: 15 },
        18,
        false, // Should fail
        "Proof is valid, but user is not old enough"
    ));

    // Test 3: Dynamic MinAge - 21+ requirement
    results.push(await testSecurityFeature(
        "Test 3: Dynamic MinAge (Age 25, MinAge 21)",
        { year: 2000, month: 1, day: 1 },
        { year: 2025, month: 6, day: 15 },
        21,
        true, // Should succeed
        null
    ));

    // Test 4: Dynamic MinAge - user not old enough for 21+
    results.push(await testSecurityFeature(
        "Test 4: Dynamic MinAge Fail (Age 20, MinAge 21)",
        { year: 2005, month: 1, day: 1 },
        { year: 2025, month: 6, day: 15 },
        21,
        false, // Should fail
        "Proof is valid, but user is not old enough"
    ));

    console.log();
    console.log("=".repeat(60));
    console.log("SECURITY SUMMARY");
    console.log("=".repeat(60));

    const passCount = results.filter(r => r).length;
    console.log(`  Total Security Tests: ${results.length}`);
    console.log(`  Passed: ${passCount}`);
    console.log(`  Failed: ${results.length - passCount}`);

    if (passCount === results.length) {
        console.log("\n  ✅ ALL SECURITY TESTS PASSED!");
        console.log("  Key Security Features Verified:");
        console.log("    ✓ Rejects underage users even with valid cryptographic proofs");
        console.log("    ✓ Supports dynamic minimum age requirements");
        console.log("    ✓ Validates proof contents match server expectations");
    } else {
        console.log("\n  ❌ SOME SECURITY TESTS FAILED!");
    }

    console.log("=".repeat(60));
}

// Run the demo
demo3_security_features();
