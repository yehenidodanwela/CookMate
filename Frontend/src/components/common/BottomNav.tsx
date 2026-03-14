import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { bottomNavStyles } from '../../styles/bottomNavStyles';
import { backgroundMusic } from '../../services/audio/backgroundMusic';
import { endBackgroundMusic } from '../../services/audio/endBackgroundMusic';
import { voiceService } from '../../services/voice';
import { uiSounds } from '../../services/audio/uiSounds';
import AlertModal from './AlertModal';

type BottomNavProps = {
  activeTab: string;
  onTabPress: (tab: string) => void;
  onNavigate?: (screen: string) => void;
  requireExitConfirmation?: boolean;
  exitConfirmationTitle?: string;
  exitConfirmationMessage?: string;
  exitConfirmationButtonText?: string;
  isCompleted?: boolean;
};

const tabIcons: Record<string, { active: string; inactive: string }> = {
  Home: { active: 'home', inactive: 'home-outline' },
  Favorite: { active: 'heart', inactive: 'heart-outline' },
  Profile: { active: 'account-circle', inactive: 'account-circle-outline' },
};

const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabPress,
  onNavigate,
  requireExitConfirmation = false,
  exitConfirmationTitle = 'Are you sure you want to leave this page?',
  exitConfirmationMessage = 'If you go now, your current cooking flow will be interrupted and you may need to start again.',
  exitConfirmationButtonText = 'Continue',
  isCompleted = false,
}) => {
  const [isAudioExpanded, setIsAudioExpanded] = React.useState(false);
  const [isMusicMuted, setIsMusicMuted] = React.useState(backgroundMusic.isMuted());
  const [isTtsMuted, setIsTtsMuted] = React.useState(voiceService.isMuted());
  const [showExitConfirmModal, setShowExitConfirmModal] = React.useState(false);
  const [pendingTab, setPendingTab] = React.useState<string | null>(null);

  const tabs = ['Home', 'Favorite', 'Profile'];
  const tabRoutes: Record<string, string> = {
    Home: 'Home',
    Favorite: 'Favorite',
    Profile: 'Profile',
  };

  const navigateToTab = (tab: string) => {
    onTabPress(tab);
    if (onNavigate && tabRoutes[tab]) {
      onNavigate(tabRoutes[tab]);
    }
  };

  const handleTabPress = (tab: string) => {
    if (!requireExitConfirmation) {
      navigateToTab(tab);
      return;
    }

    setPendingTab(tab);
    setShowExitConfirmModal(true);
  };

  const handleConfirmExitNavigation = () => {
    if (pendingTab) {
      navigateToTab(pendingTab);
    }

    setPendingTab(null);
    setShowExitConfirmModal(false);
  };

  const handleCloseExitModal = () => {
    setPendingTab(null);
    setShowExitConfirmModal(false);
  };

  const handleToggleAudioMenu = () => {
    void uiSounds.playNavButtonClick();
    setIsAudioExpanded((prev) => !prev);
  };

  const handleToggleMusicMuted = async () => {
    await uiSounds.playNavButtonClick();
    const nextMuted = await backgroundMusic.toggleMuted();
    setIsMusicMuted(nextMuted);
    // Always set cancellation ref if present
    if ((globalThis as any).__COOKING_CANCEL_REF) {
      (globalThis as any).__COOKING_CANCEL_REF.current = true;
    }
    if (nextMuted) {
      // Also stop end background music if muting
      await endBackgroundMusic.stop();
    } else {
      // If unmuting, resume the correct music
      if (isCompleted) {
        await endBackgroundMusic.start();
        await endBackgroundMusic.resume();
      } else {
        await backgroundMusic.start();
        await backgroundMusic.resume();
      }
    }
  };

  const handleToggleTtsMuted = async () => {
    const nextMuted = await voiceService.toggleMuted();
    setIsTtsMuted(nextMuted);
  };

  return (
    <View style={bottomNavStyles.container}>
      {isAudioExpanded && (
        <View style={bottomNavStyles.audioActionsContainer}>
          <TouchableOpacity
            style={bottomNavStyles.audioActionButton}
            onPress={() => {
              void handleToggleTtsMuted();
              void uiSounds.playNavButtonClick();
            }}
            accessibilityRole="button"
            accessibilityLabel={isTtsMuted ? 'Unmute text to speech' : 'Mute text to speech'}
          >
            <MaterialCommunityIcons
              name={isTtsMuted ? 'microphone-off' : 'microphone'}
              size={20}
              color="#FFFFFF"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={bottomNavStyles.audioActionButton}
            onPress={() => { void handleToggleMusicMuted(); }}
            accessibilityRole="button"
            accessibilityLabel={isMusicMuted ? 'Unmute music' : 'Mute music'}
          >
            <MaterialCommunityIcons
              name={isMusicMuted ? 'music-note-off' : 'music-note'}
              size={20}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        </View>
      )}

      {tabs.map(tab => {
        const iconName = activeTab === tab ? tabIcons[tab].active : tabIcons[tab].inactive;

        return (
          <TouchableOpacity
            key={tab}
            style={bottomNavStyles.item}
            onPress={() => {
              void uiSounds.playNavButtonClick();
              handleTabPress(tab);
            }}
          >
            <MaterialCommunityIcons
              name={iconName as any} // TypeScript fix
              size={28}
              color={activeTab === tab ? 'black' : 'gray'}
            />
            <Text
              style={[
                bottomNavStyles.text,
                activeTab === tab && bottomNavStyles.activeText,
              ]}
            >
              {tab}
            </Text>
          </TouchableOpacity>
        );
      })}

      <TouchableOpacity
        style={bottomNavStyles.item}
        onPress={handleToggleAudioMenu}
        accessibilityRole="button"
        accessibilityLabel={isAudioExpanded ? 'Close audio menu' : 'Open audio menu'}
      >
        <MaterialCommunityIcons
          name={isAudioExpanded ? 'close' : 'tune-variant'}
          size={28}
          color={isAudioExpanded ? 'black' : 'gray'}
        />
        <Text
          style={[
            bottomNavStyles.text,
            isAudioExpanded && bottomNavStyles.activeText,
          ]}
        >
          Audio
        </Text>
      </TouchableOpacity>

      <AlertModal
        visible={showExitConfirmModal}
        title={exitConfirmationTitle}
        message={exitConfirmationMessage}
        onClose={handleCloseExitModal}
        onConfirm={handleConfirmExitNavigation}
        confirmButtonText={exitConfirmationButtonText}
      />
    </View>
  );
};

export default BottomNav;
