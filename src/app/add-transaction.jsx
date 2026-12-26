
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import {
  addTransaction,
  updateTransaction,
  getCategories,
} from '../database/database';

export default function AddTransaction() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEditing = params.id !== undefined;

  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [date, setDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  // Load categories whenever this screen becomes active
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadCategories() {
        try {
          const data = await getCategories(type);

          if (isActive) {
            setCategories(data);
          }
        } catch (error) {
          console.log('Error loading categories:', error);
        }
      }

      loadCategories();

      return () => {
        isActive = false;
      };
    }, [type])
  );

  // Fill the form with existing transaction details when editing
  useEffect(() => {
    if (isEditing) {
      setType(params.type);
      setAmount(String(params.amount));
      setDescription(params.description);
      setCategory(params.category);
      setPaymentMethod(params.payment_method);
      setDate(params.date);
    }
  }, [isEditing, params.id]);

  // Save transaction
  async function saveTransaction() {
    if (
      amount.trim() === '' ||
      description.trim() === '' ||
      category.trim() === '' ||
      paymentMethod.trim() === '' ||
      date.trim() === ''
    ) {
      Alert.alert('Missing Details', 'Please fill in all the fields.');
      return;
    }

    if (isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }

    try {
      const transaction = {
        type: type,
        amount: Number(amount),
        description: description.trim(),
        category: category,
        payment_method: paymentMethod.trim(),
        date: date.trim(),
      };

      if (isEditing) {
        await updateTransaction(Number(params.id), transaction);

        Alert.alert('Success', 'Transaction updated successfully!', [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]);
      } else {
        await addTransaction(transaction);

        Alert.alert('Success', 'Transaction saved successfully!', [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]);
      }
    } catch (error) {
      console.log('Error saving transaction:', error);
      Alert.alert('Error', 'Could not save the transaction.');
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>
        {isEditing ? 'Edit Transaction' : 'Add Transaction'}
      </Text>

      <Text style={styles.subtitle}>
        Enter your transaction details below.
      </Text>

      <Text style={styles.label}>Transaction Type</Text>

      <View style={styles.typeContainer}>
        <Pressable
          style={[
            styles.typeButton,
            type === 'expense' && styles.selectedButton,
          ]}
          onPress={() => {
            setType('expense');
            setCategory('');
          }}
        >
          <Text
            style={[
              styles.typeText,
              type === 'expense' && styles.selectedText,
            ]}
          >
            Expense
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.typeButton,
            type === 'income' && styles.selectedButton,
          ]}
          onPress={() => {
            setType('income');
            setCategory('');
          }}
        >
          <Text
            style={[
              styles.typeText,
              type === 'income' && styles.selectedText,
            ]}
          >
            Income
          </Text>
        </Pressable>
      </View>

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
        placeholder="e.g. Grocery Shopping"
        value={description}
        onChangeText={setDescription}
      />

      <Text style={styles.label}>Category</Text>

      <View style={styles.categoryContainer}>
        {categories.map((item) => (
          <Pressable
            key={item.id}
            style={[
              styles.categoryButton,
              category === item.name && styles.selectedCategory,
            ]}
            onPress={() => setCategory(item.name)}
          >
            <Text
              style={[
                styles.categoryText,
                category === item.name && styles.selectedCategoryText,
              ]}
            >
              {item.name}
            </Text>
          </Pressable>
        ))}
      </View>

      {categories.length === 0 && (
        <Text style={styles.emptyText}>
          No categories available. Add one using Manage Categories.
        </Text>
      )}

      <Pressable
        style={styles.manageButton}
        onPress={() => router.push('/manage-categories')}
      >
        <Text style={styles.manageButtonText}>
          + Manage Categories
        </Text>
      </Pressable>

      <Text style={styles.label}>Payment Method</Text>

      <TextInput
        style={styles.input}
        placeholder="e.g. UPI, Cash, Card"
        value={paymentMethod}
        onChangeText={setPaymentMethod}
      />

      <Text style={styles.label}>Date (YYYY-MM-DD)</Text>

      <TextInput
        style={styles.input}
        placeholder="2026-12-12"
        value={date}
        onChangeText={setDate}
      />

      <Pressable style={styles.saveButton} onPress={saveTransaction}>
        <Text style={styles.saveButtonText}>
          {isEditing ? 'Save Changes' : 'Save Transaction'}
        </Text>
      </Pressable>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
  },

  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#286B42',
    marginTop: 20,
  },

  subtitle: {
    color: '#777777',
    marginTop: 5,
    marginBottom: 25,
  },

  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
    marginTop: 15,
  },

  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 6,
    padding: 12,
    fontSize: 15,
  },

  typeContainer: {
    flexDirection: 'row',
    gap: 10,
  },

  typeButton: {
    flex: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 6,
    alignItems: 'center',
  },

  selectedButton: {
    backgroundColor: '#286B42',
    borderColor: '#286B42',
  },

  typeText: {
    color: '#333333',
    fontWeight: 'bold',
  },

  selectedText: {
    color: '#FFFFFF',
  },

  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 10,
  },

  categoryButton: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
  },

  selectedCategory: {
    backgroundColor: '#286B42',
    borderColor: '#286B42',
  },

  categoryText: {
    color: '#333333',
    fontSize: 14,
  },

  selectedCategoryText: {
    color: '#FFFFFF',
  },

  manageButton: {
    borderWidth: 1,
    borderColor: '#286B42',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 5,
  },

  manageButtonText: {
    color: '#286B42',
    fontWeight: 'bold',
    fontSize: 14,
  },

  emptyText: {
    color: '#777777',
    fontSize: 13,
    marginBottom: 10,
  },

  saveButton: {
    backgroundColor: '#286B42',
    padding: 15,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 25,
  },

  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
