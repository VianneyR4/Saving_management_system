import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import { getDeviceId } from '../utils/deviceId';
import { API_URL, ENDPOINTS } from '../config';

export default function Login({ navigation, onLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    const requestId = Math.random().toString(36).substring(2, 9);
    const timestamp = new Date().toISOString();

    setError('');
    setLoading(true);

    console.log(`[${timestamp}] [${requestId}] [LOGIN] Starting login for: ${email}`);

    try {
      const deviceId = await getDeviceId();
      console.log(`[${timestamp}] [${requestId}] [LOGIN] Device ID: ${deviceId}`);

      const requestBody = { email, password, deviceId };
      const requestUrl = `${API_URL}${ENDPOINTS.AUTH.LOGIN}`;

      console.log(`[${timestamp}] [${requestId}] [LOGIN] Sending POST ${requestUrl}`);
      const startTime = Date.now();

      const response = await fetch(requestUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': requestId,
        },
        body: JSON.stringify(requestBody),
      });

      const responseTime = Date.now() - startTime;
      console.log(`[${timestamp}] [${requestId}] [LOGIN] Response in ${responseTime}ms: ${response.status} ${response.statusText}`);

      const textResponse = await response.text();
      let data;

      try {
        data = textResponse ? JSON.parse(textResponse) : {};
      } catch (jsonError) {
        console.error(`[${timestamp}] [${requestId}] [LOGIN] JSON parse error:`, jsonError);
        throw new Error('Invalid response format from server.');
      }

      console.log(`[${timestamp}] [${requestId}] [LOGIN] Parsed response:`, data);

      if (!response.ok) {
        const message =
          data?.message ||
          response.statusText ||
          'Login failed. Please check your credentials and try again.';

        // console.error(`[${timestamp}] [${requestId}] [LOGIN] Failed: ${message}`);
        throw new Error(message);
      }

      if (data?.token) {
        console.log(`[${timestamp}] [${requestId}] [LOGIN] Success. Token received.`);
        onLoggedIn?.(data.token);
        navigation.replace('Dashboard');
      } else {
        throw new Error('Missing authentication token.');
      }

    } catch (e) {
      const errorTime = new Date().toISOString();
      const errorMessage = e.message || 'Unexpected error occurred during login.';

      // console.error(`[${errorTime}] [${requestId}] [LOGIN] Error:`, e);

      setError(errorMessage);

      Alert.alert(
        'Login Error',
        `Error: ${errorMessage}`,
        [
          { text: 'OK', style: 'cancel' },
          {
            text: 'Copy Details',
            onPress: () => {
              // const errorDetails = `Error: ${errorMessage}\nRequest ID: ${requestId}\nTime: ${errorTime}`;
              // Clipboard.setString(errorDetails);
              // Alert.alert('Copied', 'Error details copied to clipboard.');
            },
          },
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <TextInput
        placeholder="Email"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        placeholder="Password"
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Loading...' : 'Login'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Don’t have an account? Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
  },
  button: {
    backgroundColor: '#22c55e',
    padding: 14,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    backgroundColor: '#a7e3b9',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  link: {
    color: '#22c55e',
    marginTop: 12,
    textAlign: 'center',
  },
  error: {
    color: '#c00',
    backgroundColor: '#fee',
    borderColor: '#fcc',
    borderWidth: 1,
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
});
