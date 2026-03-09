import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { bottomNavStyles } from '../../styles/bottomNavStyles';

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

  return (
    <View style={bottomNavStyles.container}>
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
    </View>
  );
};

export default BottomNav;
