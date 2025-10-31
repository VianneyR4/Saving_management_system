import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Login from './src/screens/Login';
import Register from './src/screens/Register';
import Dashboard from './src/screens/Dashboard';
import Profile from './src/screens/Profile';
import { savePushToken } from './src/api';
import { useServerStatus } from './src/utils/serverStatus.jsx';

const Stack = createNativeStackNavigator();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [token, setToken] = useState(null);

  // Register for push notifications and save token after login
  const registerForPushNotificationsAsync = async (authToken) => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') return;

      const projectId = Constants?.expoConfig?.extra?.eas?.projectId || Constants?.easConfig?.projectId;
      const expoToken = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
      await savePushToken(authToken, expoToken);
    } catch (e) {
      // Swallow errors silently
    }
  };

  // Check server status
  useServerStatus();

  return (
    <View style={styles.container}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Login" options={{ headerShown: false }}>
            {(props) => <Login {...props} onLoggedIn={(t) => { setToken(t); registerForPushNotificationsAsync(t); }} />}
          </Stack.Screen>
          <Stack.Screen name="Register" component={Register} options={{ title: 'Register' }} />
          <Stack.Screen 
            name="Dashboard"
            options={({ navigation }) => ({
              title: 'Savings Account',
              headerRight: () => (
                <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                  <MaterialIcons name="account-circle" size={24} color="#333" />
                </TouchableOpacity>
              ),
            })}
          >
            {(props) => <Dashboard {...props} token={token} />}
          </Stack.Screen>
          <Stack.Screen name="Profile" options={{ title: 'Profile' }}>
            {(props) => <Profile {...props} token={token} onLogout={() => setToken(null)} />}
          </Stack.Screen>
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
