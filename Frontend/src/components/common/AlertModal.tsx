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
            onPress={onClose}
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
    padding: 24,
    paddingBottom: 50,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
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
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.headings,
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    fontWeight: '400',
    color: colors.bodyText,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
