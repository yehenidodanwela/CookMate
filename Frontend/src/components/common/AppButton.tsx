import React from 'react';
import { Text, TouchableOpacity, StyleProp, ViewStyle } from 'react-native';
import { buttonStyles } from '../../styles/buttonStyles';
import { uiSounds } from '../../services/audio/uiSounds';

type AppButtonProps = {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

const AppButton: React.FC<AppButtonProps> = ({ title, onPress, style }) => {
  const handlePress = () => {
    void uiSounds.playButtonClick();
    onPress();
  };

  return (
    <TouchableOpacity style={[buttonStyles.button, style]} onPress={handlePress}>
      <Text style={buttonStyles.text}>{title}</Text>
    </TouchableOpacity>
  );
};

export default AppButton;
