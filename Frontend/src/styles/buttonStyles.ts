import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { spacing } from './spacing';

export const buttonStyles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg, // THIS makes width adapt to text
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start', // key for auto width
    height: 56,
  },
  text: {
    color: colors.buttontext,
    fontSize: 20,
    fontWeight: '500',
    
    
  },
  icon: {
    position: 'absolute',
    left: 20,
    width: 25,
    height: 25,
    marginRight: 20,
  },
  disabled: {
    opacity: 0.5,
  },
});
