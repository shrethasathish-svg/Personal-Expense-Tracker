import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  deleteTransaction,
  getTransactions,
} from '../../database/database';

// Convert a JavaScript Date to YYYY-MM-DD using the phone's local date.
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function HomeScreen() {
  const router = useRouter();

  const [transactions, setTransactions] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('Monthly');

  // Current local date and date range for this week (Monday to Sunday).
  const today = new Date();
  const todayString = formatDate(today);
  const currentMonth = todayString.slice(0, 7);

  const weekStart = new Date(today);
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const weekStartString = formatDate(weekStart);
  const weekEndString = formatDate(weekEnd);

  // Calculate all-time income, expenses, and available amount.
  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalAmount = totalIncome - totalExpenses;

  // Calculate this month's income and expenses.
  const monthlyIncome = transactions
    .filter(
      (item) =>
        item.type === 'income' &&
        typeof item.date === 'string' &&
        item.date.startsWith(currentMonth)
    )
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const monthlyExpenses = transactions
    .filter(
      (item) =>
        item.type === 'expense' &&
        typeof item.date === 'string' &&
        item.date.startsWith(currentMonth)
    )
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  // Select expenses for the chosen Daily, Weekly, or Monthly period.
  const periodTransactions = transactions.filter((item) => {
    if (
      item.type !== 'expense' ||
      typeof item.date !== 'string'
    ) {
      return false;
    }

    if (selectedPeriod === 'Daily') {
      return item.date === todayString;
    }

    if (selectedPeriod === 'Weekly') {
      return item.date >= weekStartString && item.date <= weekEndString;
    }

    return item.date.startsWith(currentMonth);
  });

  const periodExpenses = periodTransactions.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  // Group the selected period's expenses by category.
  const categoryExpenses = periodTransactions.reduce((result, item) => {
    const categoryName = item.category || 'Others';
    result[categoryName] =
      (result[categoryName] || 0) + Number(item.amount || 0);

    return result;
  }, {});

  // Find the largest category amount to calculate the bar widths.
  const maxCategoryExpense = Math.max(
    ...Object.values(categoryExpenses),
    0
  );

  // Load transactions from SQLite.
  const loadTransactions = useCallback(async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.log('Error loading transactions:', error);
      Alert.alert('Error', 'Could not load your transactions.');
    }
  }, []);

  // Reload the list whenever the Home screen becomes active.
  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [loadTransactions])
  );

  // Delete a transaction.
  function handleDeleteTransaction(id) {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTransaction(id);
              await loadTransactions();
            } catch (error) {
              console.log('Error deleting transaction:', error);
              Alert.alert('Error', 'Could not delete the transaction.');
            }
          },
        },
      ]
    );
  }

  // Open a transaction in the Add Transaction screen for editing.
  function handleEditTransaction(item) {
    router.push({
      pathname: '/add-transaction',
      params: {
        id: String(item.id),
        type: item.type,
        amount: String(item.amount),
        description: item.description,
        category: item.category,
        payment_method: item.payment_method,
        date: item.date,
      },
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>WELCOME BACK</Text>
            <Text style={styles.username}>Hello, Shretha!</Text>
          </View>

          <View style={styles.profile}>
            <Text style={styles.profileText}>S</Text>
          </View>
        </View>

        {/* Total Amount */}
        <View style={styles.balanceCard}>
          <Text style={styles.cardLabel}>TOTAL AMOUNT</Text>
          <Text style={styles.balanceAmount}>
            ₹{totalAmount.toLocaleString('en-IN')}
          </Text>
          <Text style={styles.cardSubtext}>Your available balance</Text>
        </View>

        {/* This month's income and expenses */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={styles.incomeAmount}>
              ₹{monthlyIncome.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.smallText}>This month</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={styles.expenseAmount}>
              ₹{monthlyExpenses.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.smallText}>This month</Text>
          </View>
        </View>

        {/* Spending Overview */}
        <Text style={styles.sectionTitle}>Spending Overview</Text>

        <View style={styles.spendingCard}>
          {/* Period Selection */}
          <View style={styles.periodContainer}>
            {['Daily', 'Weekly', 'Monthly'].map((period) => (
              <Pressable
                key={period}
                style={[
                  styles.periodButton,
                  selectedPeriod === period && styles.selectedPeriodButton,
                ]}
                onPress={() => setSelectedPeriod(period)}
              >
                <Text
                  style={[
                    styles.periodText,
                    selectedPeriod === period && styles.selectedPeriodText,
                  ]}
                >
                  {period}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.spendingAmount}>
            ₹{periodExpenses.toLocaleString('en-IN')}
          </Text>

          <Text style={styles.spendingText}>
            Total spent {selectedPeriod.toLowerCase()}
          </Text>

          <View style={styles.categoryDivider} />

          <Text style={styles.categoryHeading}>Category Breakdown</Text>

          {Object.keys(categoryExpenses).length === 0 ? (
            <Text style={styles.smallText}>
              No expenses for this period.
            </Text>
          ) : (
            Object.entries(categoryExpenses).map(([categoryName, amount]) => (
              <View key={categoryName} style={styles.categoryItem}>
                <View style={styles.categoryRow}>
                  <Text style={styles.categoryName}>{categoryName}</Text>
                  <Text style={styles.categoryAmount}>
                    ₹{amount.toLocaleString('en-IN')}
                  </Text>
                </View>

                <View style={styles.categoryBarBackground}>
                  <View
                    style={[
                      styles.categoryBarFill,
                      {
                        width: `${
                          maxCategoryExpense > 0
                            ? (amount / maxCategoryExpense) * 100
                            : 0
                        }%`,
                      },
                    ]}
                  />
                </View>
              </View>
            ))
          )}
        </View>

        {/* Lending and Borrowing */}
        <Pressable
          style={styles.loansButton}
          onPress={() => router.push('/loans')}
        >
          <Text style={styles.loansButtonText}>Lending & Borrowing</Text>
        </Pressable>

        {/* Recent Transactions */}
        <View style={styles.transactionHeader}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>

          <Pressable
            style={styles.addButton}
            onPress={() => router.push('/add-transaction')}
          >
            <Text style={styles.addButtonText}>+</Text>
          </Pressable>
        </View>

        {transactions.length === 0 ? (
          <Text style={styles.emptyText}>
            No transactions yet. Tap + to add your first transaction.
          </Text>
        ) : (
          transactions.map((item) => (
            <View style={styles.transactionCard} key={item.id}>
              <View style={styles.transactionDetails}>
                <Text style={styles.transactionTitle}>
                  {item.description}
                </Text>
                <Text style={styles.smallText}>
                  {item.category} · {item.date}
                </Text>
              </View>

              <Text
                style={[
                  styles.transactionAmount,
                  {
                    color: item.type === 'income' ? 'green' : 'red',
                  },
                ]}
              >
                {item.type === 'income' ? '+' : '-'}₹
                {Number(item.amount).toLocaleString('en-IN')}
              </Text>

              <Pressable
                style={styles.editButton}
                onPress={() => handleEditTransaction(item)}
              >
                <Text style={styles.editButtonText}>Edit</Text>
              </Pressable>

              <Pressable
                style={styles.deleteButton}
                onPress={() => handleDeleteTransaction(item.id)}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            </View>
          ))
        )}

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 25,
  },

  greeting: {
    color: '#777777',
    fontSize: 12,
  },

  username: {
    color: '#222222',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 5,
  },

  profile: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DDEBDD',
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileText: {
    color: '#236B3B',
    fontSize: 18,
    fontWeight: 'bold',
  },

  balanceCard: {
    backgroundColor: '#286B42',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
  },

  cardLabel: {
    color: '#FFFFFF',
    fontSize: 13,
  },

  balanceAmount: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 10,
  },

  cardSubtext: {
    color: '#E0E0E0',
    fontSize: 12,
    marginTop: 8,
  },

  summaryContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 25,
  },

  summaryCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 15,
  },

  summaryLabel: {
    color: '#555555',
    fontSize: 14,
  },

  incomeAmount: {
    color: 'green',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 10,
  },

  expenseAmount: {
    color: 'red',
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 10,
  },

  smallText: {
    color: '#777777',
    fontSize: 12,
    marginTop: 5,
  },

  sectionTitle: {
    color: '#222222',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  spendingCard: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 15,
    marginBottom: 25,
  },

  periodContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  periodButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 5,
  },

  selectedPeriodButton: {
    backgroundColor: '#286B42',
    borderColor: '#286B42',
  },

  periodText: {
    color: '#333333',
    fontSize: 13,
  },

  selectedPeriodText: {
    color: '#FFFFFF',
  },

  spendingAmount: {
    color: '#286B42',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 10,
  },

  spendingText: {
    color: '#555555',
    fontSize: 12,
    marginTop: 5,
  },

  categoryDivider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 15,
  },

  categoryHeading: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 10,
  },

  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },

  categoryName: {
    fontSize: 13,
    color: '#555555',
  },

  categoryAmount: {
    fontSize: 13,
    color: '#222222',
    fontWeight: 'bold',
  },

  categoryItem: {
    marginBottom: 12,
  },

  categoryBarBackground: {
    height: 9,
    backgroundColor: '#E5E5E5',
    borderRadius: 5,
    marginTop: 7,
  },

  categoryBarFill: {
    height: 9,
    backgroundColor: '#286B42',
    borderRadius: 5,
  },

  loansButton: {
    backgroundColor: '#286B42',
    padding: 15,
    borderRadius: 7,
    marginTop: 5,
    marginBottom: 25,
    alignItems: 'center',
  },

  loansButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  addButton: {
    backgroundColor: '#286B42',
    width: 35,
    height: 35,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },

  addButtonText: {
    color: '#FFFFFF',
    fontSize: 25,
  },

  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },

  transactionDetails: {
    flex: 1,
  },

  transactionTitle: {
    color: '#222222',
    fontSize: 14,
    fontWeight: 'bold',
  },

  transactionAmount: {
    fontSize: 14,
    fontWeight: 'bold',
  },

  editButton: {
    backgroundColor: '#E5F0E8',
    padding: 8,
    borderRadius: 5,
    marginLeft: 10,
  },

  editButtonText: {
    color: '#286B42',
    fontSize: 12,
  },

  deleteButton: {
    backgroundColor: '#FFE5E5',
    padding: 8,
    borderRadius: 5,
    marginLeft: 8,
  },

  deleteButtonText: {
    color: 'red',
    fontSize: 12,
  },

  emptyText: {
    color: '#777777',
    fontSize: 13,
    marginBottom: 20,
  },
});
