import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ThemeProvider } from './src/theme/ThemeContext';
import CalmBreakButton from './src/components/CalmBreakButton';
import { MapProvider } from './src/map/MapContext';
import SignInScreen from './src/screens/SignInScreen';
import ChildrenScreen from './src/screens/ChildrenScreen';

import HomeScreen from './src/screens/HomeScreen';
import ScanScreen from './src/screens/ScanScreen';
import SelectDestinationScreen from './src/screens/SelectDestinationScreen';
import NavigationScreen from './src/screens/NavigationScreen';
import ArrivalScreen from './src/screens/ArrivalScreen';
import PanicScreen from './src/screens/PanicScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

function App() {
  return (
    <ThemeProvider>
      <MapProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={({ navigation }) => ({
              headerRight: () => (
                <CalmBreakButton onPress={() => navigation.navigate('Panic')} />
              ),
            })}
          >
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ title: 'AutiPath' }}
            />
            <Stack.Screen
              name="Scan"
              component={ScanScreen}
              options={{ title: 'Scan QR Code' }}
            />
            <Stack.Screen
              name="SelectDestination"
              component={SelectDestinationScreen}
              options={{ title: 'Choose Destination' }}
            />
            <Stack.Screen
              name="Navigation"
              component={NavigationScreen}
              options={{ title: 'Navigate' }}
            />
            <Stack.Screen
              name="Arrival"
              component={ArrivalScreen}
              options={{ title: 'Arrived!' }}
            />
            <Stack.Screen
              name="Panic"
              component={PanicScreen}
              options={{
                title: 'Calm Break',
                headerBackVisible: false,
                headerRight: undefined,
              }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ title: 'Settings' }}
            />
            <Stack.Screen
              name="SignIn"
              component={SignInScreen}
              options={{ title: 'Caregiver', headerRight: undefined }}
            />
            <Stack.Screen
              name="Children"
              component={ChildrenScreen}
              options={{ title: 'Children', headerRight: undefined }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </MapProvider>
    </ThemeProvider>
  );
}

export default App;
