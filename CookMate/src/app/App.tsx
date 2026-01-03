// import React, { useState } from 'react';
// import { SafeAreaView, View, Text } from 'react-native';

// import AppButton from '../../src/components/common/AppButton';
// import BottomNav from '../components/common/BottomNav';

// export default function App() {
//   const [activeTab, setActiveTab] = useState('Home');

//   return (
//     <SafeAreaView style={{ flex: 1 }}>
//       {/* Main Content */}
//       <View style={{ flex: 1, padding: 20 }}>
//         <Text style={{ fontSize: 20, fontWeight: '500', marginBottom: 20 }}>
//           CookMate
//         </Text>

//         <AppButton
//           title="Get Started"
//           onPress={() => alert('Button pressed')}
//         />
//       </View>

//     {/* Bottom Navigation */}
//       <BottomNav activeTab={activeTab} onTabPress={setActiveTab} />
//     </SafeAreaView>
//   );
// }

import React from 'react';
import { SafeAreaView, View } from 'react-native';
import HomeScreen from '../screens/HomeScreen';

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <HomeScreen />
    </SafeAreaView>
  );
}

