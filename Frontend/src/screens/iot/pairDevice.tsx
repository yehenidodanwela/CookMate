import AppButton from '../../components/common/AppButton';
import BottomNav from '../../components/common/BottomNav';
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView, Alert } from 'react-native';


interface pairDeviceProps {
  onNavigate?: (screen: string) => void;
}


const PairDeviceScreen: React.FC<pairDeviceProps> = ({ onNavigate })=>{
  const [activeTab, setActiveTab] = useState('Profile');
return (
    
    

);
};

export default pairDeviceScreen;