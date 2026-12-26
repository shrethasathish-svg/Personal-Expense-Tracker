
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  deleteLoan,
  getLoans,
  updateLoanStatus,
} from '../database/database';

export default function LoansScreen() {
  const router = useRouter();
  const [loans, setLoans] = useState([]);

  const loadLoans = async () => {
    try {
      const data = await getLoans();
      setLoans(data);
    } catch (error) {
      Alert.alert('Error', 'Could not load records.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadLoans();
    }, [])
  );

  // Calculate pending lent and borrowed amounts
  const lent = loans
    .filter(item => item.loan_type === 'lent' && item.status === 'pending')
    .reduce((sum, item) => sum + item.amount, 0);

  const borrowed = loans
    .filter(item => item.loan_type === 'borrowed' && item.status === 'pending')
    .reduce((sum, item) => sum + item.amount, 0);

  // Change payment status
  const changeStatus = (id, currentStatus) => {
    const newStatus = currentStatus === 'paid' ? 'pending' : 'paid';

    Alert.alert(
      'Update Status',
      `Mark this record as ${newStatus}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            try {
              await updateLoanStatus(id, newStatus);
              loadLoans();
            } catch (error) {
              Alert.alert('Error', 'Could not update status.');
            }
          },
        },
      ]
    );
  };

  // Edit a record
  const editLoan = (item) => {
    router.push({
      pathname: '/add-loan',
      params: {
        id: String(item.id),
        loan_type: item.loan_type,
        person_name: item.person_name,
        amount: String(item.amount),
        description: item.description,
        date: item.date,
        status: item.status,
      },
    });
  };

  // Delete a record
  const removeLoan = (id) => {
    Alert.alert(
      'Delete Record',
      'Are you sure you want to delete this record?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteLoan(id);
              loadLoans();
            } catch (error) {
              Alert.alert('Error', 'Could not delete record.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Lending & Borrowing</Text>

        <Text style={styles.subtitle}>
          Keep track of money between you and others.
        </Text>

        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>YOU LENT</Text>
            <Text style={styles.lentAmount}>
              ₹{lent.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.smallText}>Pending amount</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>YOU BORROWED</Text>
            <Text style={styles.borrowedAmount}>
              ₹{borrowed.toLocaleString('en-IN')}
            </Text>
            <Text style={styles.smallText}>Pending amount</Text>
          </View>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() => router.push('/add-loan')}
        >
          <Text style={styles.addButtonText}>+ Add Record</Text>
        </Pressable>

        <Text style={styles.sectionHeading}>Your Records</Text>

        {loans.length === 0 ? (
          <Text style={styles.emptyText}>
            No lending or borrowing records yet.
          </Text>
        ) : (
          loans.map(item => (
            <View key={item.id} style={styles.loanCard}>
              <View style={styles.loanInfo}>
                <Text style={styles.personName}>
                  {item.person_name}
                </Text>

                <Text style={styles.description}>
                  {item.loan_type === 'lent' ? 'Lent' : 'Borrowed'} · {item.description}
                </Text>

                <Text style={styles.date}>{item.date}</Text>

                <Text
                  style={item.status === 'paid' ? styles.paid : styles.pending}
                >
                  {item.status === 'paid' ? 'Paid' : 'Pending'}
                </Text>
              </View>

              <View style={styles.loanActions}>
                <Text style={styles.loanAmount}>
                  ₹{Number(item.amount).toLocaleString('en-IN')}
                </Text>

                <Pressable onPress={() => editLoan(item)}>
                  <Text style={styles.editButton}>Edit</Text>
                </Pressable>

                <Pressable
                  onPress={() => changeStatus(item.id, item.status)}
                >
                  <Text style={styles.paidButton}>
                    {item.status === 'paid' ? 'Mark Pending' : 'Mark Paid'}
                  </Text>
                </Pressable>

                <Pressable onPress={() => removeLoan(item.id)}>
                  <Text style={styles.deleteButton}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#222222',
  },
  subtitle: {
    color: '#777777',
    marginTop: 6,
    marginBottom: 20,
  },
  summaryContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#DDDDDD',
    padding: 15,
    borderRadius: 8,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#777777',
  },
  lentAmount: {
    color: '#286B42',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
  },
  borrowedAmount: {
    color: '#C47A25',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
  },
  smallText: {
    color: '#888888',
    fontSize: 11,
    marginTop: 5,
  },
  addButton: {
    backgroundColor: '#286B42',
    padding: 15,
    borderRadius: 7,
    alignItems: 'center',
    marginTop: 20,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  sectionHeading: {
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 12,
  },
  emptyText: {
    color: '#888888',
    textAlign: 'center',
    marginTop: 20,
  },
  loanCard: {
    borderWidth: 1,
    borderColor: '#DDDDDD',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  loanInfo: {
    flex: 1,
    paddingRight: 8,
  },
  personName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  description: {
    color: '#555555',
    marginTop: 5,
  },
  date: {
    color: '#888888',
    fontSize: 12,
    marginTop: 5,
  },
  loanActions: {
    alignItems: 'flex-end',
  },
  loanAmount: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  paid: {
    color: '#286B42',
    marginTop: 8,
  },
  pending: {
    color: '#C47A25',
    marginTop: 8,
  },
  editButton: {
    color: '#286B42',
    marginTop: 8,
    fontWeight: 'bold',
  },
  paidButton: {
    color: '#286B42',
    marginTop: 8,
    fontWeight: 'bold',
  },
  deleteButton: {
    color: '#D32F2F',
    marginTop: 8,
  },
});
