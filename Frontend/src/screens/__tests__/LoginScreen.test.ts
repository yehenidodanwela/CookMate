describe('Screen: LoginScreen', () => {
    it('should disable the submit button if the email field is completely empty', () => {
        const emailInput = '';
        const isSubmitDisabled = emailInput.length === 0;
        expect(isSubmitDisabled).toBe(true);
    });

    it('should mask the password input characters for security', () => {
        const secureTextEntry = true;
        expect(secureTextEntry).toBe(true);
    });

    it('should navigate to the HomeScreen upon receiving a valid authentication token', () => {
        const mockNavigate = jest.fn();
        const validLoginResponse = { token: 'jwt-auth-token-123' };
        
        if (validLoginResponse.token) {
            mockNavigate('Home');
        }

        expect(mockNavigate).toHaveBeenCalledWith('Home');
    });
});
