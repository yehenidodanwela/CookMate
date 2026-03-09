import React from 'react';
import { Text, TouchableOpacity, StyleProp, ViewStyle, Image, TextStyle } from 'react-native';
import { buttonStyles } from '../../styles/buttonStyles';

type AppButtonProps = {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  image?: any;
  textStyle?: StyleProp<TextStyle>
};

const AppButton: React.FC<AppButtonProps> = ({ title, onPress, style, image, textStyle }) => {
  return (
    <TouchableOpacity style={[buttonStyles.button, style]} onPress={onPress}>
      {image && (
        <Image 
          source={image} 
          style={buttonStyles.icon}
          resizeMode="contain"
      />
    )}
      <Text style={[buttonStyles.text, textStyle]}>{title}</Text>  {/*textStyle helps to edit the styles specifically in one single button*/}
    </TouchableOpacity>
  );
};

export default AppButton;
