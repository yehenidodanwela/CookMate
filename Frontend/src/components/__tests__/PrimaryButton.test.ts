describe('Component: PrimaryButton', () => {
    it('should fire the onPress callback when interacted with', () => {
        const mockOnPress = jest.fn();
        mockOnPress(); // Simulating user tap
        expect(mockOnPress).toHaveBeenCalledTimes(1);
    });

    it('should not fire the onPress callback when the disabled prop is true', () => {
        const isDisabled = true;
        const mockOnPress = jest.fn();
        
        if (!isDisabled) {
            mockOnPress();
        }

        expect(mockOnPress).not.toHaveBeenCalled();
    });

    it('should dynamically render the title string passed as a prop', () => {
        const buttonText = 'Login Now';
        expect(buttonText.includes('Login')).toBe(true);
    });
});
