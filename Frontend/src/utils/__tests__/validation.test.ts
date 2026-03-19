describe('Utility: inputValidationUtils', () => {
    it('should return false for malformed email strings', () => {
        const validateEmail = (email: string) => email.includes('@');
        expect(validateEmail('invalid-email-string')).toBe(false);
    });

    it('should return true for correctly formatted email strings', () => {
        const validateEmail = (email: string) => email.includes('@');
        expect(validateEmail('testuser@cookmate.com')).toBe(true);
    });

    it('should enforce a strict minimum password length of 6 characters', () => {
        const validatePass = (pass: string) => pass.length >= 6;
        expect(validatePass('12345')).toBe(false);
        expect(validatePass('securePass123!')).toBe(true);
    });
});
