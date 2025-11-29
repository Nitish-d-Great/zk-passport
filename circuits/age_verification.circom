pragma circom 2.0.0;

include "circomlib/circuits/comparators.circom";

template AgeVerification() {

    // Private inputs (not revealed)
    signal input birthYear;
    signal input birthMonth;
    signal input birthDay;
    
    // Public inputs
    signal input currentYear;
    signal input currentMonth;
    signal input currentDay;
    signal input minAge;
    
    // Output: 1 if age >= minAge, 0 otherwise
    signal output isOldEnough;
    
    // 1. Calculate limit date (when prover turns minAge)
    signal limitDate;
    limitDate <== (birthYear + minAge) * 10000 + birthMonth * 100 + birthDay;

    // 2. Calculate current date
    signal currentDate;
    currentDate <== currentYear * 10000 + currentMonth * 100 + currentDay;

    // 3. Check if currentDate >= limitDate
    component ageCheck = GreaterEqThan(32); // 32 bits is enough for date integer (e.g. 20250101)
    ageCheck.in[0] <== currentDate;
    ageCheck.in[1] <== limitDate;

    isOldEnough <== ageCheck.out;
    
    // Add constraint to ensure output is strictly binary (0 or 1)
    isOldEnough * (1 - isOldEnough) === 0;
}

component main {public [currentYear, currentMonth, currentDay, minAge]} = AgeVerification();
