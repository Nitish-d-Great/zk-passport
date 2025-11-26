pragma circom 2.0.0;

include "node_modules/circomlib/circuits/comparators.circom";

template NationalityVerification() {
    // Private input: actual country code
    signal input actualCountryCode;
    
    // Public input: required country code
    signal input requiredCountryCode;
    
    // Output: 1 if match, 0 otherwise
    signal output isValidNationality;
    
    component eq = IsEqual();
    eq.in[0] <== actualCountryCode;
    eq.in[1] <== requiredCountryCode;
    
    isValidNationality <== eq.out;
}

component main {public [requiredCountryCode]} = NationalityVerification();
