import React from 'react';
import {View,Text,StyleSheet,TouchableOpacity, Image} from 'react-native';
import {  typography } from '../../themes';
import { buttonStyles } from '../../styles/buttonStyles';
import { colors } from '../../styles/colors';


type StatusScreenProps = {
  type: 'no-internet' | 'no-wifi';
  onRetry: () => void;
};

const NoInternetScreen = ({ type, onRetry }: StatusScreenProps) => {
  return (
    <View style={styles.container}>
      {/* Icon */}
      <Image 
        source={require('../../assets/images/icons/No-Wifi.png')}
        style={styles.image}
        resizeMode="contain"
          
      />

      {/* Title */}
      <Text style={styles.title}>Ooops!</Text>

      {/* Message */}
      <Text style={styles.message}>
        No Internet Connection Found,{'\n'}
        Please Check Your Internet Connection.
      </Text>

      {/* Button */}
      <TouchableOpacity style={[buttonStyles.button, styles.buttonCenter]} onPress={onRetry}>
        <Text style={buttonStyles.text} >Try Again</Text>
      </TouchableOpacity>
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  image:{
    width: 120,
    height: 120,
  },

  title: {
    fontSize: 28,
    fontWeight: '600',
    marginTop: 30,
  },
  message:{
    marginTop: 40,
    fontSize: 17,
    fontWeight: '400',
    color: colors.bodyText, 
    textAlign: 'center', // This centers the lines of text
    lineHeight: 22, // Adds breathing room between the two lines
    

  },

  buttonCenter:{
    marginTop: 50,
    alignSelf: 'center',
  }
});


export default NoInternetScreen;
