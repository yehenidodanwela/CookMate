import { StyleSheet } from 'react-native';
import { colors } from './colors';

export const bottomNavStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    backgroundColor: colors.cardBackground,
    height: 75,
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
});
