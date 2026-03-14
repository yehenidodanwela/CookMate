  // Play success sound
  const playSuccessSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/audio/success.mp3')
      );
      await sound.playAsync();
      setTimeout(() => sound.unloadAsync(), 1000);
    } catch (e) {}
  };
import { Audio } from 'expo-av';
  // Play tap sound
  const playTapSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('../../assets/audio/tap.mp3')
      );
      await sound.playAsync();
      setTimeout(() => sound.unloadAsync(), 1000);
    } catch (e) {}
  };
import React from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Text,
  ViewStyle,
} from 'react-native';
import MaterialIcon from '@expo/vector-icons/MaterialCommunityIcons';
import AppButton from './AppButton';
import { colors } from '../../styles/colors';

interface AlertModalProps {
  visible: boolean;
  title: string;
  message: string;
  icon?: React.ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  confirmButtonText?: string;
  confirmPlayClickSound?: boolean;
  cardStyle?: ViewStyle;
  buttonContainerStyle?: ViewStyle;
}

const AlertModal: React.FC<AlertModalProps> = ({
  visible,
  title,
  message,
  icon,
  onClose,
  onConfirm,
  confirmButtonText = 'Continue',
  confirmPlayClickSound = true,
  cardStyle,
  buttonContainerStyle,
}) => {
  React.useEffect(() => {
    if (visible && (
      title === 'Congratulations!' ||
      message.includes('successfully created') ||
      message.includes('password has been reset successfully') ||
      message.includes('allergy updates are saved') ||
      message.includes('changes have been saved successfully') ||
      message.includes('account and all associated data have been permanently deleted')
    )) {
      playSuccessSound();
    }
  }, [visible, title, message]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {/* Overlay */}
      <View style={styles.overlay}>
        {/* Alert Card */}
        <View style={[styles.card, cardStyle]}>
          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              playTapSound();
              setTimeout(onClose, 120);
            }}
          >
            <MaterialIcon
              name="close"
              size={24}
              color={colors.headings}
            />
          </TouchableOpacity>

          {/* Icon/Image */}
          {icon && (
            <View style={styles.icon}>
              {icon}
            </View>
          )}

          {/* Title */}
          <Text style={styles.title}>{title}</Text>

          {/* Message */}
          <Text style={styles.message}>{message}</Text>

          {/* Continue Button */}
          <View style={[styles.buttonContainer, buttonContainerStyle]}>
            <AppButton
              title={confirmButtonText}
              playClickSound={confirmPlayClickSound}
              onPress={onConfirm}
              style={{ alignSelf: 'center' }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default AlertModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: colors.appBackground,
    borderRadius: 16,
    padding: 32,
    paddingBottom: 50,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320, // make modal longer and wider
    minHeight: 320, // ensure more vertical space
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 8,
    zIndex: 1,
  },
  icon: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: -16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.headings,
    textAlign: 'center',
    marginBottom: 12,
    marginTop: 32, // add more space below close button
  },
  // Removed duplicate message style
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    fontSize: 16,
    color: colors.bodyText,
    textAlign: 'center',
    marginBottom: 32,
    marginTop: 12,
  },
});
