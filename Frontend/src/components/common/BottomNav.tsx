import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { bottomNavStyles } from '../../styles/bottomNavStyles';
import { backgroundMusic } from '../../services/audio/backgroundMusic';
import { voiceService } from '../../services/voice';

type BottomNavProps = {
  activeTab: string;
  onTabPress: (tab: string) => void;
  onNavigate?: (screen: string) => void;
};

const tabIcons: Record<string, { active: string; inactive: string }> = {
  Home: { active: 'home', inactive: 'home-outline' },
  Favorite: { active: 'heart', inactive: 'heart-outline' },
  Profile: { active: 'account-circle', inactive: 'account-circle-outline' },
};

const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabPress, onNavigate }) => {
  const [isAudioExpanded, setIsAudioExpanded] = React.useState(false);
  const [isMusicMuted, setIsMusicMuted] = React.useState(backgroundMusic.isMuted());
  const [isTtsMuted, setIsTtsMuted] = React.useState(voiceService.isMuted());

  const tabs = ['Home', 'Favorite', 'Profile'];
  const tabRoutes: Record<string, string> = {
    Home: 'Home',
    Favorite: 'Favorite',
    Profile: 'Profile',
  };

  const handleTabPress = (tab: string) => {
    onTabPress(tab);
    if (onNavigate && tabRoutes[tab]) {
      onNavigate(tabRoutes[tab]);
    }
  };

  const handleToggleAudioMenu = () => {
    setIsAudioExpanded((prev) => !prev);
  };

  const handleToggleMusicMuted = async () => {
    const nextMuted = await backgroundMusic.toggleMuted();
    setIsMusicMuted(nextMuted);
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
            onPress={() => {
              void handleToggleMusicMuted();
            }}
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
            onPress={() => handleTabPress(tab)}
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
    </View>
  );
};

export default BottomNav;
