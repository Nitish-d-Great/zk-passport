pragma circom 2.0.0;

include "circomlib/circuits/comparators.circom";

template NationalityVerification() {

    // Private input: actual country code
    signal input actualCountryCode;
    
    // Public input: required country code
    signal input requiredCountryCode;
    
    // Output: 1 if countries match, 0 otherwise
    signal output isValidNationality;
    
    // the following check is used to pass PICUS constraint checks, it performs greater than or equal to check on both country codes,
    // and returns the AND of the two checks, making sure the output is true only when both country codes are equal

    // Check if actual >= required
    component ge1 = GreaterEqThan(64);
    ge1.in[0] <== actualCountryCode;
    ge1.in[1] <== requiredCountryCode;

    // Check if required >= actual
    component ge2 = GreaterEqThan(64);
    ge2.in[0] <== requiredCountryCode;
    ge2.in[1] <== actualCountryCode;
    
    // If both are true, then they are equal
    isValidNationality <== ge1.out * ge2.out;
    
    // Add constraint to ensure output is strictly binary (0 or 1)
    isValidNationality * (1 - isValidNationality) === 0;
}

component main {public [requiredCountryCode]} = NationalityVerification();
