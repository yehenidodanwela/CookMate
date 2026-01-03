import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { buttonStyles } from '../../styles/buttonStyles';

type AppButtonProps = {
  title: string;
  onPress: () => void;
};

const AppButton: React.FC<AppButtonProps> = ({ title, onPress }) => {
  return (
    <TouchableOpacity style={buttonStyles.button} onPress={onPress}>
      <Text style={buttonStyles.text}>{title}</Text>
    </TouchableOpacity>
  );
};

export default AppButton;
