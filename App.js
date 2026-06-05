import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen     from './screens/HomeScreen';
import LocationScreen from './screens/P8_Location/LocationScreen';
import AboutScreen    from './screens/AboutScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Beranda') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Lokasi') {
              iconName = focused ? 'location' : 'location-outline';
            } else if (route.name === 'Tentang') {
              iconName = focused ? 'person' : 'person-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor:   '#0056b3',
          tabBarInactiveTintColor: 'gray',
          headerStyle:             { backgroundColor: '#0056b3' },
          headerTintColor:         '#fff',
          headerTitleStyle:        { fontWeight: 'bold' },
        })}
      >
        <Tab.Screen name="Beranda" component={HomeScreen}     options={{ title: 'Beranda' }} />
        <Tab.Screen name="Lokasi"  component={LocationScreen} options={{ title: 'Lokasi Saya' }} />
        <Tab.Screen name="Tentang" component={AboutScreen}    options={{ title: 'Tentang Saya' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}