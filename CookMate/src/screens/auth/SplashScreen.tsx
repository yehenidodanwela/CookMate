import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Text } from 'react-native-paper';
// Import team's theme
import { colors, spacing, typography, theme } from '../../themes';


const SplashScreen = () => {
  return (
    <View style={styles.container}>

      {/*Image*/}
      <Image 
        source={require('../../assets/images/illustrations/background_and_character/Logo.png')}

        style={styles.logo}
        resizeMode="contain"
      />
      
      <Text style={styles.title}>COOKMATE</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.splashBackground, // Using theme
    justifyContent: 'center',
    alignItems: 'center',
  },

  logo: {
    width: 150, // Image will be invisible without these
    height: 150,
  },
  
  title: {
    fontWeight: '800',
    color: theme.colors.text,
    textAlign: 'center',
    letterSpacing: 0.3,
    marginTop: 0,
    
  },
});

export default SplashScreen;