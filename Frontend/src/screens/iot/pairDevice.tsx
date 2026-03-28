import AppButton from '../../components/common/AppButton';
import BottomNav from '../../components/common/BottomNav';
import React, { useState } from 'react';
import { View,Image, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import AlertModal from '../../components/common/AlertModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface pairDeviceProps {
  onNavigate: (screen: string) => void;
}


const PairDeviceScreen: React.FC<pairDeviceProps> = ({ onNavigate })=>{
  const [activeTab, setActiveTab] = useState<string>('');
  const [isConnected, setIsConnected] = useState(false);

  //To show the success message
  const [showAlert, setShowAlert] = useState(false);
  const [showDisconnectAlert, setShowDisconnectAlert] = useState(false);

  React.useEffect(() => {
    const loadState = async () => {
      const connected = await AsyncStorage.getItem('isIotConnected');
      setIsConnected(connected === 'true');
    };
    loadState();
  }, []);

  const handleConnect = async () => {
    await AsyncStorage.setItem('isIotConnected', 'true');
    setIsConnected(true);
    setShowAlert(true);
  };

  const handleDisconnect = async () => {
    await AsyncStorage.setItem('isIotConnected', 'false');
    setIsConnected(false);
    setShowDisconnectAlert(true);
  };

return (
    <SafeAreaView style={styles.container}>
        {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.headerSide}
          onPress={() => onNavigate?.('connectionScreen')}
        >
            <Text style={styles.backArrow}>{'‹'}</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Connect Device</Text>

        <View style={styles.headerSide} />

      </View>

      <View>

        {/*Fire icon*/}
        <Image
          source={require('../../assets/images/icons/iot.png')}
          style={styles.img}
          
        />

        <Text style={styles.text}>
          CookMate Smart Sensor {'\n'}version: 1.0.0
        </Text>


        {/* Button */}
        {isConnected ? (
          <AppButton style={styles.button}
                    title="Disconnect Device"
                    onPress={handleDisconnect}
            />
        ) : (
          <AppButton style={styles.button}
                    title="Connect Device"
                    onPress={handleConnect}
            />
        )}
      </View>

        <BottomNav
            activeTab={activeTab}
            onTabPress={setActiveTab}
            onNavigate={onNavigate}
        />

        {/* Alert Modal */}
      <AlertModal
        visible={showAlert}
        title="Device connected successfully!"
        message="Your CookMate Smart Sensor is now connected!"
        icon={
          <Image
            source={require('../../assets/images/icons/Success.png')}
            style={{ width: 80, height: 80 }}
            resizeMode="contain"
          />
        }
        onClose={() => setShowAlert(false)}
        onConfirm={() => {
          setShowAlert(false);
          onNavigate ('Home');
        }}
        confirmButtonText="Continue"
      />

       <AlertModal
        visible={showDisconnectAlert}
        title="Device Disconnected"
        message="Your CookMate Smart Sensor has been disconnected."
        icon={
          <Image
             source={require('../../assets/images/icons/iot.png')} // Reusing iot image for disconnect info
             style={{ width: 80, height: 80 }}
             resizeMode="contain"
          />
        }
        onClose={() => setShowDisconnectAlert(false)}
        onConfirm={() => {
          setShowDisconnectAlert(false);
          onNavigate ('Home');
        }}
        confirmButtonText="Continue"
      />

    </SafeAreaView>
    

);
};


const styles=StyleSheet.create({
   container: {
    flex: 1,
    backgroundColor: '#F8F6F2',
    justifyContent: 'space-between',
  },


   headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '12%',
    paddingHorizontal: 20,
    marginBottom: 5,
  },

  headerSide: {
    width: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backArrow: {
    fontSize: 28,
    color: '#000',
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F1F1F',
  },


  img:{
    width: 120,
    height: 120,
    marginTop: '2%',  
    alignSelf: 'center'

  },

  text:{
    textAlign: 'center',
    color: '#6D6D6D',
    fontSize: 15,
    fontWeight: '500',
    marginTop: '5%',
    lineHeight: 22,
    marginBottom: 350
  },

  button: {
        width: '50%',
        alignItems: 'center',
        paddingHorizontal: 5,
        justifyContent: 'center',
        alignSelf: 'center',
        marginBottom: 15, 
        marginTop: -50
        
  },

  arrow: {
    fontSize: 20,
    color: '#7A7A7A',
  }, 
})

export default PairDeviceScreen;