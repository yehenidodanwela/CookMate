import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { typography } from '../../themes';
import { colors } from '../../styles/colors';
import BottomNav from '../../components/common/BottomNav';


interface IoTConnectionScreenProps {
  onNavigate?: (screen: string) => void;
}

const IoTConnectionScreen: React.FC<IoTConnectionScreenProps> = ({ onNavigate })=>{
  const [activeTab, setActiveTab] = useState<string>('');


  return (
    <SafeAreaView style={styles.container}>
        {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.headerSide}
          onPress={() => onNavigate?.('SensorAD')}
        >
            <Text style={styles.backArrow}>{'‹'}</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Connect Device</Text>

        <View style={styles.headerSide} />

      </View>

      {/* Device card */}
      <TouchableOpacity 
      style={styles.deviceCard}
      onPress={() => onNavigate?.('pairDevice')}
      >
        <Text style={styles.deviceText}>CookMate Smart Sensor 1045{" "}</Text>
        <Text style={styles.arrow}>{'›'}</Text>
      </TouchableOpacity>
      

        <BottomNav
            activeTab={activeTab}
            onTabPress={setActiveTab}
            onNavigate={onNavigate}
        />
    </SafeAreaView>
    

);
};

export default IoTConnectionScreen;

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
    marginBottom: 20,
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

  deviceText: {
    fontSize: 14,
    color: '#5C5C5C',
    fontWeight: '600',
  },

  arrow: {
    fontSize: 20,
    color: '#7A7A7A',
  }, 
})