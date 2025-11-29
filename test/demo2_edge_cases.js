/**
 * DEMO 2: Edge Cases - Birthday Precision
 * 
 * Demonstrates the precision of the age verification system.
 * Tests three critical scenarios around a user's birthday.
 */

const snarkjs = require("snarkjs");
const axios = require("axios");

async function testCase(caseName, birthDate, currentDate, minAge, expectedResult) {
    console.log(`\n📝 ${caseName}`);
    console.log(`  Birth Date: ${birthDate.year}-${birthDate.month}-${birthDate.day}`);
    console.log(`  Current Date: ${currentDate.year}-${currentDate.month}-${currentDate.day}`);
    console.log(`  Min Age: ${minAge}`);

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

        const isOldEnough = publicSignals[0];
        const response = await axios.post("http://localhost:3000/verify-proof", {
            proof,
            publicSignals
        });

        const passed = response.data.success &&
            response.data.verified &&
            isOldEnough === expectedResult;

        if (passed) {
            console.log(`  ✅ PASS - Result: ${isOldEnough} (Expected: ${expectedResult})`);
        } else {
            console.log(`  ❌ FAIL - Result: ${isOldEnough} (Expected: ${expectedResult})`);
        }

        return passed;
    } catch (error) {
        console.log(`  ❌ ERROR: ${error.message}`);
        return false;
    }
}

async function demo2_edge_cases() {
    console.log("=".repeat(60));
    console.log("DEMO 2: Edge Cases - Birthday Precision");
    console.log("=".repeat(60));
    console.log();
    console.log("📋 Scenario:");
    console.log("  Testing a user born on June 15, 2007");
    console.log("  Current date: June 15, 2025 (exactly 18th birthday)");
    console.log("  Requirement: Must be 18 or older");
    console.log();
    console.log("Testing three critical edge cases...");

    const results = [];

    // Case 1: Exact birthday (18 years old today)
    results.push(await testCase(
        "Case 1: Exact Birthday (Born June 15, 2007, Today is June 15, 2025)",
        { year: 2007, month: 6, day: 15 },
        { year: 2025, month: 6, day: 15 },
        18,
        "1" // Should PASS - exactly 18 years old
    ));

    // Case 2: One day before birthday (17 years, 364 days old)
    results.push(await testCase(
        "Case 2: One Day Before Birthday (Born June 16, 2007, Today is June 15, 2025)",
        { year: 2007, month: 6, day: 16 },
        { year: 2025, month: 6, day: 15 },
        18,
        "0" // Should FAIL - not yet 18
    ));

    // Case 3: One day after birthday (18 years, 1 day old)
    results.push(await testCase(
        "Case 3: One Day After Birthday (Born June 14, 2007, Today is June 15, 2025)",
        { year: 2007, month: 6, day: 14 },
        { year: 2025, month: 6, day: 15 },
        18,
        "1" // Should PASS - over 18
    ));

    console.log();
    console.log("=".repeat(60));
    console.log("RESULTS SUMMARY");
    console.log("=".repeat(60));

    const passCount = results.filter(r => r).length;
    console.log(`  Total Tests: ${results.length}`);
    console.log(`  Passed: ${passCount}`);
    console.log(`  Failed: ${results.length - passCount}`);

    if (passCount === results.length) {
        console.log("\n  ✅ ALL EDGE CASES PASSED!");
        console.log("  The system correctly handles day-level precision.");
    } else {
        console.log("\n  ❌ SOME TESTS FAILED!");
    }

    console.log("=".repeat(60));
}

// Run the demo
demo2_edge_cases();
