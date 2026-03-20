import AppButton from '../../components/common/AppButton';
import BottomNav from '../../components/common/BottomNav';
import React, { useState } from 'react';
import { View,Image, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';


interface pairDeviceProps {
  onNavigate?: (screen: string) => void;
}


const PairDeviceScreen: React.FC<pairDeviceProps> = ({ onNavigate })=>{
  const [activeTab, setActiveTab] = useState('Profile');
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
        <AppButton style={styles.button}
                  title=" Connect Device"
                  onPress={() => onNavigate?.('')}
          />
      </View>

        <BottomNav
            activeTab={activeTab}
            onTabPress={setActiveTab}
            onNavigate={onNavigate}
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

  deviceCard: {
    width: '82%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 2},
    elevation: 2,
    marginTop: '-150%',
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