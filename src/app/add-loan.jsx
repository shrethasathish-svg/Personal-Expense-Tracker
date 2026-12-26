
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addLoan, updateLoan } from '../database/database';

export default function AddLoanScreen() {
  const router = useRouter();

  const params = useLocalSearchParams();

  const isEditing = Boolean(params.id);

  const [loanType, setLoanType] = useState('lent');
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(
    new Date().toLocaleDateString('en-CA')
  );
  const [status, setStatus] = useState('pending');

  // Fill the form with existing record details when editing
  useEffect(() => {
    if (isEditing) {
      setLoanType(params.loan_type || 'lent');
      setPersonName(params.person_name || '');
      setAmount(params.amount || '');
      setDescription(params.description || '');
      setDate(params.date || '');
      setStatus(params.status || 'pending');
    }
  }, [params.id]);

  const saveLoan = async () => {
    if (
      !personName.trim() ||
      !amount.trim() ||
      !description.trim() ||
      !date.trim()
    ) {
      Alert.alert('Missing Details', 'Please fill in all the fields.');
      return;
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert(
        'Invalid Amount',
        'Please enter an amount greater than zero.'
      );
      return;
    }

    const loanData = {
      loan_type: loanType,
      person_name: personName.trim(),
      amount: numericAmount,
      description: description.trim(),
      date: date.trim(),
      status: status,
    };

    try {
      if (isEditing) {
        await updateLoan(Number(params.id), loanData);

        Alert.alert('Success', 'Record updated successfully!', [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]);
      } else {
        await addLoan({
          ...loanData,
          status: 'pending',
        });

        Alert.alert('Success', 'Record added successfully!', [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Could not save the record.');
      console.log(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>
          {isEditing ? 'Edit Record' : 'Add Record'}
        </Text>

        <Text style={styles.subtitle}>
          Enter your lending or borrowing details.
        </Text>

        <Text style={styles.label}>Record Type</Text>

        <View style={styles.typeContainer}>
          <Pressable
            style={[
              styles.typeButton,
              loanType === 'lent' && styles.selectedType,
            ]}
            onPress={() => setLoanType('lent')}
          >
            <Text
              style={[
                styles.typeText,
                loanType === 'lent' && styles.selectedTypeText,
              ]}
            >
              I Lent Money
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.typeButton,
              loanType === 'borrowed' && styles.selectedType,
            ]}
            onPress={() => setLoanType('borrowed')}
          >
            <Text
              style={[
                styles.typeText,
                loanType === 'borrowed' && styles.selectedTypeText,
              ]}
            >
              I Borrowed Money
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Person's Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter person's name"
          value={personName}
          onChangeText={setPersonName}
        />

        <Text style={styles.label}>Amount (₹)</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter amount"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Money for lunch"
          value={description}
          onChangeText={setDescription}
        />

        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DD"
          value={date}
          onChangeText={setDate}
        />

        {isEditing && (
          <>
            <Text style={styles.label}>Payment Status</Text>

            <View style={styles.typeContainer}>
              <Pressable
                style={[
                  styles.typeButton,
                  status === 'pending' && styles.selectedType,
                ]}
                onPress={() => setStatus('pending')}
              >
                <Text
                  style={[
                    styles.typeText,
                    status === 'pending' && styles.selectedTypeText,
                  ]}
                >
                  Pending
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.typeButton,
                  status === 'paid' && styles.selectedType,
                ]}
                onPress={() => setStatus('paid')}
              >
                <Text
                  style={[
                    styles.typeText,
                    status === 'paid' && styles.selectedTypeText,
                  ]}
                >
                  Paid
                </Text>
              </Pressable>
            </View>
          </>
        )}

        <Pressable style={styles.saveButton} onPress={saveLoan}>
          <Text style={styles.saveButtonText}>
            {isEditing ? 'Save Changes' : 'Save Record'}
          </Text>
        </Pressable>

        <Pressable
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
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
    marginBottom: 25,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
    marginTop: 15,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  typeButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 7,
    padding: 13,
    alignItems: 'center',
  },
  selectedType: {
    backgroundColor: '#286B42',
    borderColor: '#286B42',
  },
  typeText: {
    color: '#333333',
    fontSize: 13,
  },
  selectedTypeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 7,
    padding: 13,
    fontSize: 15,
    color: '#222222',
  },
  saveButton: {
    backgroundColor: '#286B42',
    padding: 15,
    borderRadius: 7,
    alignItems: 'center',
    marginTop: 30,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelButton: {
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelButtonText: {
    color: '#666666',
    fontSize: 15,
  },
});
