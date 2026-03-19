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

    

    </SafeAreaView>

);
};

export default IoTConnectionScreen;