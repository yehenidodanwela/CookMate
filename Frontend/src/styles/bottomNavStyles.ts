import { StyleSheet } from 'react-native';
import { colors } from './colors';

export const bottomNavStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    backgroundColor: colors.cardBackground,
    height: 75,
    position: 'relative',
  },
  item: {
    alignItems: 'center',
  },
  text: {
    fontSize: 16,
    color: colors.bodyText,
  },
  activeText: {
    color: colors.headings,
    fontWeight: '500',
  },
  audioActionsContainer: {
    position: 'absolute',
    right: 20,
    bottom: 84,
    gap: 10,
    zIndex: 10,
    elevation: 10,
  },
  audioActionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
});
