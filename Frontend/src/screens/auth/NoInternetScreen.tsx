import React, { useState } from 'react';
import {View,Text,StyleSheet,TouchableOpacity, Image} from 'react-native';
import { buttonStyles } from '../../styles/buttonStyles';
import { colors } from '../../styles/colors';
import NetInfo from '@react-native-community/netinfo';



type StatusScreenProps = {
  onConnectionSuccess: () => void;
};

const NoInternetScreen = ({ onConnectionSuccess }: StatusScreenProps) => {

  const [isLoading, setIsLoading] = useState(false);

  const onRetry = () => {
    setIsLoading(true);

    // Simulate a check and verify connection via NetInfo
    setTimeout(async () => {
      const state = await NetInfo.fetch();

      if (state.isConnected && state.isInternetReachable !== false) {
        onConnectionSuccess();
      } else {
        setIsLoading(false);
      }

    }, 2000);
  };
  return (
    <View style={styles.container}>


      <View style={styles.contentArea}>
          {/*If loading show spinner*/}
          {isLoading ?(

            <>
              <Image
                source={require('../../assets/images/icons/Loading_icon.gif')}
                style={styles.spinner}
                resizeMode="contain"
              />

              <Text style={styles.loading}>Loading</Text>
            </>
          ) : (

            <>
              {/* No Internet UI */}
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

            </>
          )}
    </View>    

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
  
  loading: {
    fontSize: 25,
    fontWeight: '600',
    marginTop: 150,
    position: 'absolute',
  },

  spinner: {
  width: 250,
  height: 250,
},


  message:{
    marginTop: 30,
    fontSize: 17,
    fontWeight: '400',
    color: colors.bodyText, 
    textAlign: 'center', // This centers the lines of text
    lineHeight: 22, // Adds breathing room between the two lines
    

  },

  buttonCenter:{
    marginTop: 80,
    alignSelf: 'center',
    width: '50%'
  },

  contentArea: {
     // adjust this value until both screens match perfectly
  alignItems: 'center',
  justifyContent: 'center',
  height: 280,
},


  
});


export default NoInternetScreen;


