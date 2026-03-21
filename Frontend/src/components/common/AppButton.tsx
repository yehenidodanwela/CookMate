import React from 'react';
import { Text, TouchableOpacity, StyleProp, ViewStyle, Image, TextStyle, ImageSourcePropType } from 'react-native';
import { buttonStyles } from '../../styles/buttonStyles';
import { Audio } from 'expo-av';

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
  const handlePress = async () => {
    if (playClickSound) {
      try {
        const { sound } = await Audio.Sound.createAsync(
          require('../../assets/audio/button-click.mp3'),
          { shouldPlay: true, isLooping: false, volume: 1.0 }
        );
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            sound.unloadAsync();
          }
        });
      } catch {}
    }
    onPress();
  };

  return (
    <TouchableOpacity
      style={[buttonStyles.button, style, disabled ? buttonStyles.disabled : null]}
      onPress={handlePress}
      disabled={disabled}
    >
      {image ? <Image source={image} style={buttonStyles.icon} /> : null}
      <Text style={[buttonStyles.text, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

export default AppButton;
