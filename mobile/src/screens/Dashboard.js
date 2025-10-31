import React, { useEffect, useState, useCallback } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  StyleSheet,
} from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import { getBalance, getTransactions, deposit, withdraw, getProfile } from '../api'

export default function DashboardScreen({ navigation, token }) {
  const [balance, setBalance] = useState(0)
  const [amount, setAmount] = useState('')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState({ balance: true, transactions: true, action: false })
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [user, setUser] = useState(null)
  // token is passed from App after login

  // Fetch balance
  const fetchBalance = async () => {
    try {
      setLoading(prev => ({ ...prev, balance: true }))
      const data = await getBalance(token)
      setBalance(data.balance)
    } catch (err) {
      console.log('Error fetching balance:', err)
      setError('Unable to load balance')
    } finally {
      setLoading(prev => ({ ...prev, balance: false }))
    }
  }

  // Fetch transactions
  const fetchTransactionsData = async () => {
    try {
      setLoading(prev => ({ ...prev, transactions: true }))
      const data = await getTransactions(token)
      setTransactions(data.transactions || [])
    } catch (err) {
      console.log('Error fetching transactions:', err)
      setError('Unable to load transactions')
    } finally {
      setLoading(prev => ({ ...prev, transactions: false }))
    }
  }

  // Combined fetch
  const fetchAll = async () => {
    await Promise.all([fetchBalance(), fetchTransactionsData()])
  }

  // Refresh
  const onRefresh = async () => {
    setRefreshing(true)
    await fetchAll()
    setRefreshing(false)
  }

  useEffect(() => {
    if (token) {
      fetchAll()
      ;(async () => {
        try {
          const data = await getProfile(token)
          setUser(data.user)
        } catch (_) {}
      })()
    }
  }, [token])

  const getDateValue = (item) => item?.date || item?.createdAt || item?.updatedAt
  const formatDate = (value) => {
    if (!value) return '-'
    const parsed = new Date(value)
    if (!isNaN(parsed.getTime())) {
      return parsed.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    }
    const numeric = Number(value)
    if (!Number.isNaN(numeric)) {
      const fromNum = new Date(numeric)
      if (!isNaN(fromNum.getTime())) {
        return fromNum.toLocaleString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      }
    }
    return '-'
  }

  // Handle input
  const handleAmountChange = useCallback((text) => {
    if (/^\d*\.?\d{0,2}$/.test(text) || text === '') {
      setAmount(text)
      setError('')
    }
  }, [])

  // Handle deposit
  const handleDeposit = async () => {
    if (!amount) return setError('Enter amount')
    try {
      setLoading(prev => ({ ...prev, action: true }))
      setError('')
      await deposit(token, parseFloat(amount))
      setAmount('')
      await fetchAll()
      setSuccess('Deposit successful!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.log('Deposit failed:', err)
      setError(err.message || 'Deposit failed')
    } finally {
      setLoading(prev => ({ ...prev, action: false }))
    }
  }

  // Handle withdraw
  const handleWithdraw = async () => {
    if (!amount) return setError('Enter amount')
    try {
      setLoading(prev => ({ ...prev, action: true }))
      setError('')
      await withdraw(token, parseFloat(amount))
      setAmount('')
      await fetchAll()
      setSuccess('Withdrawal successful!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.log('Withdrawal failed:', err)
      setError(err.message || 'Withdrawal failed')
    } finally {
      setLoading(prev => ({ ...prev, action: false }))
    }
  }

  return (
    <FlatList
      contentContainerStyle={styles.container}
      data={transactions}
      keyExtractor={(item) => item.id?.toString()}
      refreshing={refreshing}
      onRefresh={onRefresh}
      ListHeaderComponent={
        <>
          {/* Error banner */}
          {error ? (
            <View style={styles.errorCard}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Balance */}
          <View style={styles.card}>
            <View style={styles.balanceHeader}>
              <Text style={styles.balanceHeaderTitle}>Current Balance</Text>
              <TouchableOpacity style={styles.btnIcon} onPress={fetchBalance}>
                <MaterialIcons name="refresh" size={18} color="#111" />
              </TouchableOpacity>
            </View>
            {loading.balance ? (
              <ActivityIndicator size="small" color="#555" />
            ) : (
              <Text style={styles.balanceAmount}>RWF {balance?.toLocaleString?.() || 0}</Text>
            )}
          </View>

          {/* Input + Buttons */}
          <View style={styles.card}>
            <TextInput
              style={styles.input}
              placeholder="Enter amount"
              keyboardType="numeric"
              value={amount}
              onChangeText={handleAmountChange}
              editable={!loading.action}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {success ? <Text style={styles.success}>{success}</Text> : null}
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: '#4CAF50' }]}
                onPress={handleDeposit}
                disabled={loading.action}
              >
                {loading.action ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Deposit</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, { backgroundColor: '#F44336' }]}
                onPress={handleWithdraw}
                disabled={loading.action}
              >
                {loading.action ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Withdraw</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.card}><Text style={styles.sectionTitle}>Recent Transactions</Text></View>
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.transactionItem}>
          <MaterialIcons
            name={item.type === 'deposit' ? 'arrow-downward' : 'arrow-upward'}
            size={20}
            color={item.type === 'deposit' ? '#4CAF50' : '#F44336'}
          />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.transactionType}>{item.type}</Text>
            <Text style={styles.transactionDate}>{formatDate(getDateValue(item))}</Text>
          </View>
          <Text style={styles.transactionAmount}>
            {item.type === 'deposit' ? '+' : '-'}RWF {item.amount.toLocaleString()}
          </Text>
        </View>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListEmptyComponent={
        <View style={styles.card}>
          {loading.transactions ? (
            <>
              <ActivityIndicator size="small" color="#555" />
              <Text>Loading transactions...</Text>
            </>
          ) : (
            <Text style={styles.noTransactions}>No recent activity</Text>
          )}
        </View>
      }
    />
  )
}

/* ========== COMPONENTS ========== */

const BalanceCard = ({ balance, loading }) => (
  <View style={styles.balanceCard}>
    <Text style={styles.balanceLabel}>Current Balance</Text>
    {loading ? (
      <ActivityIndicator size="small" color="#555" />
    ) : (
      <Text style={styles.balanceValue}>RWF {balance?.toLocaleString?.() || 0}</Text>
    )}
  </View>
)

const TransactionList = ({ loading, transactions }) => {
  const formatDate = (dateString) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <View style={styles.transactions}>
        <ActivityIndicator size="small" color="#555" />
        <Text>Loading transactions...</Text>
      </View>
    )
  }

  if (!transactions?.length) {
    return (
      <View style={styles.transactions}>
        <Text style={styles.noTransactions}>No recent activity</Text>
      </View>
    )
  }

  return (
    <View style={styles.transactions}>
      <Text style={styles.sectionTitle}>Recent Transactions</Text>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id?.toString()}
        renderItem={({ item }) => (
          <View style={styles.transactionItem}>
            <MaterialIcons
              name={item.type === 'deposit' ? 'arrow-downward' : 'arrow-upward'}
              size={20}
              color={item.type === 'deposit' ? '#4CAF50' : '#F44336'}
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.transactionType}>{item.type}</Text>
              <Text style={styles.transactionDate}>{formatDate(item.date)}</Text>
            </View>
            <Text style={styles.transactionAmount}>
              {item.type === 'deposit' ? '+' : '-'}RWF {item.amount.toLocaleString()}
            </Text>
          </View>
        )}
      />
    </View>
  )
}

/* ========== STYLES ========== */

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  balanceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#777',
  },
  balanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 5,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#eeeeee',
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  balanceHeaderTitle: { margin: 0, fontSize: 16, fontWeight: '500', color: '#666' },
  btnIcon: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ddd',
    width: 32,
    height: 32,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceAmount: { fontSize: 36, fontWeight: '700', color: '#22c55e' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  button: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  error: {
    color: '#F44336',
    fontSize: 13,
    marginBottom: 5,
  },
  errorCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { color: '#c00' },
  success: {
    color: '#4CAF50',
    fontSize: 13,
    marginBottom: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  transactionType: {
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  transactionDate: {
    fontSize: 12,
    color: '#777',
  },
  transactionAmount: {
    fontWeight: 'bold',
    color: '#333',
  },
  noTransactions: {
    textAlign: 'center',
    color: '#777',
  },
  separator: {
    height: 8,
  },
})
