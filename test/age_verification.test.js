const { generateAgeProof, verifyAgeProof } = require('../src/prover');

describe('Age Verification Tests', () => {
    test('User over 18 should generate valid proof', async () => {
        const birthDate = { year: 2000, month: 5, day: 15 };
        const currentDate = { year: 2025, month: 11, day: 10 };
        const minAge = 18;
        
        const { proof, publicSignals } = await generateAgeProof(
            birthDate, currentDate, minAge
        );
        
        const verified = await verifyAgeProof(proof, publicSignals);
        expect(verified).toBe(true);
        expect(publicSignals[0]).toBe('1'); // isOldEnough = 1
    });
    
    test('User under 18 should generate valid proof of being under age', async () => {
        const birthDate = { year: 2010, month: 5, day: 15 };
        const currentDate = { year: 2025, month: 11, day: 10 };
        const minAge = 18;
        
        const { proof, publicSignals } = await generateAgeProof(
            birthDate, currentDate, minAge
        );
        
        const verified = await verifyAgeProof(proof, publicSignals);
        expect(verified).toBe(true);
        expect(publicSignals[0]).toBe('0'); // isOldEnough = 0
    });
});
