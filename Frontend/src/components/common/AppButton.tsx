import React from 'react';
import { Text, TouchableOpacity, StyleProp, ViewStyle, Image, TextStyle, ImageSourcePropType } from 'react-native';
import { buttonStyles } from '../../styles/buttonStyles';
import { uiSounds } from '../../services/audio/uiSounds';

type AppButtonProps = {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  image?: ImageSourcePropType;
  playClickSound?: boolean;
  disabled?: boolean;
};

const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  style,
  textStyle,
  image,
  playClickSound = true,
  disabled = false,
}) => {
  const handlePress = () => {
    if (disabled) return;
    if (playClickSound) {
      void uiSounds.playButtonClick();
    }
    onPress();
  };

  return (
    <TouchableOpacity
      style={[buttonStyles.button, style, disabled && { opacity: 0.6 }]}
      onPress={handlePress}
      disabled={disabled}
    >
      {image ? <Image source={image} style={buttonStyles.icon} /> : null}
      <Text style={[buttonStyles.text, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

export default AppButton;