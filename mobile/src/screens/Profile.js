import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import { getProfile, logout } from '../api'

export default function Profile({ navigation, token, onLogout }) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)

  // ✅ Customize the native navigation bar to match your custom design
  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: 'Profile',
      headerTitleAlign: 'center',
      headerTintColor: '#333',
      headerTitleStyle: {
        fontWeight: '700',
        fontSize: 20,
        color: '#111',
      },
      headerStyle: {
        backgroundColor: '#f5f7fb',
        elevation: 0,
        shadowOpacity: 0,
      },
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ marginLeft: 12 }}
        >
          <MaterialIcons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
      ),
    })
  }, [navigation])

  // ✅ Fetch user profile
  useEffect(() => {
    let isMounted = true
    const fetchProfile = async () => {
      try {
        const data = await getProfile(token)
        if (isMounted) setUser(data.user)
      } catch (e) {
        if (isMounted) setError(e.message || 'Failed to load profile')
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    if (token) fetchProfile()
    return () => { isMounted = false }
  }, [token])

  // ✅ Handle logout
  const handleLogout = async () => {
    try {
      await logout(token)
    } catch (_) {}
    onLogout?.()
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] })
  }

  // ✅ Loading state
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#111827" />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {/* Profile Info */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Name</Text>
          <Text style={styles.value}>{user?.name || '-'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user?.email || '-'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Device</Text>
          <Text style={styles.value}>{user?.deviceId || '-'}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Balance</Text>
          <Text style={styles.value}>RWF {Number(user?.balance || 0).toLocaleString()}</Text>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <MaterialIcons name="logout" size={20} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fb',
    padding: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {
    color: '#666',
    fontSize: 14,
  },
  value: {
    color: '#111',
    fontWeight: '600',
    fontSize: 14,
  },
  error: {
    color: '#c00',
    marginTop: 8,
  },
  logoutBtn: {
    marginTop: 24,
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: '700',
    marginLeft: 8,
  },
})
