import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { register } from '../api';
import { getDeviceId } from '../utils/deviceId';

export default function Register({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleRegister = async () => {
    setError('');
    setLoading(true);
    try {
      const deviceId = await getDeviceId();
      await register({ name, email, password, deviceId });
      setSuccess(true);
      setTimeout(() => navigation.replace('Login'), 2000);
    } catch (e) {
      setError(e.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register</Text>
      {success ? (
        <View style={styles.successBox}>
          <Text style={styles.successTitle}>Success!</Text>
          <Text style={styles.successText}>Account created. Wait for admin verification.</Text>
        </View>
      ) : (
        <>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TextInput placeholder="Full Name" style={styles.input} value={name} onChangeText={setName} />
          <TextInput placeholder="Email" style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <TextInput placeholder="Password" style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />
          <TextInput placeholder="Confirm Password" style={styles.input} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry />
          <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Create Account'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Already have an account? Login</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '600', color: '#000', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 6, padding: 12, marginBottom: 12 },
  button: { backgroundColor: '#22c55e', padding: 14, borderRadius: 6, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontWeight: '600' },
  link: { color: '#22c55e', marginTop: 12, textAlign: 'center' },
  error: { color: '#c00', backgroundColor: '#fee', borderColor: '#fcc', borderWidth: 1, padding: 8, borderRadius: 4, marginBottom: 12 },
  successBox: { padding: 16, borderWidth: 1, borderColor: '#a7f3d0', backgroundColor: '#d1fae5', borderRadius: 6 },
  successTitle: { color: '#065f46', fontWeight: '700', marginBottom: 6 },
  successText: { color: '#065f46' }
});
