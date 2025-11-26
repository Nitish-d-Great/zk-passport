pragma circom 2.0.0;

include "node_modules/circomlib/circuits/comparators.circom";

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
    
    // Calculate age in years
    signal ageYears;
    ageYears <== currentYear - birthYear;
    
    // Check if birthday has passed this year
    component monthCheck = GreaterEqThan(8);
    monthCheck.in[0] <== currentMonth;
    monthCheck.in[1] <== birthMonth;
    
    component dayCheck = GreaterEqThan(8);
    dayCheck.in[0] <== currentDay;
    dayCheck.in[1] <== birthDay;
    
    // Age verification logic
    component ageCheck = GreaterEqThan(8);
    ageCheck.in[0] <== ageYears;
    ageCheck.in[1] <== minAge;
    
    isOldEnough <== ageCheck.out;
}

component main {public [currentYear, currentMonth, currentDay, minAge]} = AgeVerification();
