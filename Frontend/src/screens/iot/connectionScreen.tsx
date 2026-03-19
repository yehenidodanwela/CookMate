import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { typography } from '../../themes';
import { colors } from '../../styles/colors';


type IoTConnectionScreenProps = {
  onNavigate?: (screen: string) => void;
};

const IoTConnectionScreen: React.FC<IoTConnectionScreenProps> = ({
  onNavigate,
}) => {
  return (
    <SafeAreaView style={styles.container}>
        {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.headerSide}
          onPress={() => onNavigate?.('HelpSupport')}
        >
            <Text style={styles.backArrow}>{'‹'}</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Connect Device</Text>

        <View style={styles.headerSide} />

      </View>

      {/* Device card */}
      <TouchableOpacity style={styles.deviceCard}>
        <Text style={styles.deviceText}>CookMate Smart Sensor 1045</Text>
        <Text style={styles.arrow}>{'›'}</Text>
      </TouchableOpacity>
      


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


  arrow: {
    fontSize: 20,
    color: '#7A7A7A',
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
})