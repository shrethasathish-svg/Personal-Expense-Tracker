
import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useFocusEffect, useRouter } from 'expo-router';

import {
  addCategory,
  deleteCategory,
  getCategories,
} from '../database/database';

export default function ManageCategories() {
  const router = useRouter();

  const [type, setType] = useState('expense');
  const [categoryName, setCategoryName] = useState('');
  const [categories, setCategories] = useState([]);

  const loadCategories = useCallback(async () => {
    try {
      const data = await getCategories(type);
      setCategories(data);
    } catch (error) {
      console.log('Error loading categories:', error);
      Alert.alert('Error', 'Could not load categories.');
    }
  }, [type]);

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [loadCategories])
  );

  async function handleAddCategory() {
    const name = categoryName.trim();

    if (name === '') {
      Alert.alert('Missing Name', 'Please enter a category name.');
      return;
    }

    const alreadyExists = categories.some(
      (item) => item.name.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      Alert.alert('Duplicate Category', 'This category already exists.');
      return;
    }

    try {
      const added = await addCategory(name, type);

if (!added) {
  Alert.alert('Duplicate Category', 'This category already exists.');
  return;
}

setCategoryName('');
await loadCategories();

      Alert.alert('Success', 'Category added successfully.');
    } catch (error) {
      console.log('Error adding category:', error);
      Alert.alert('Error', 'Could not add the category.');
    }
  }

  function handleDeleteCategory(id, name) {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete ${name}?`,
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
              const deleted = await deleteCategory(id);

              if (!deleted) {
                Alert.alert(
                  'Cannot Delete',
                  'This category is already used by a transaction.'
                );
                return;
              }

              await loadCategories();
            } catch (error) {
              console.log('Error deleting category:', error);
              Alert.alert('Error', 'Could not delete category.');
            }
          },
        },
      ]
    );
  }

  function changeType(newType) {
    setType(newType);
    setCategoryName('');
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.heading}>Manage Categories</Text>

      <Text style={styles.subtitle}>
        Add and manage your income and expense categories.
      </Text>

      <Text style={styles.label}>Category Type</Text>

      <View style={styles.typeContainer}>
        <Pressable
          style={[
            styles.typeButton,
            type === 'expense' && styles.selectedButton,
          ]}
          onPress={() => changeType('expense')}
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
          onPress={() => changeType('income')}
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

      <Text style={styles.label}>New Category</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter category name"
        value={categoryName}
        onChangeText={setCategoryName}
        maxLength={30}
      />

      <Pressable style={styles.addButton} onPress={handleAddCategory}>
        <Text style={styles.addButtonText}>Add Category</Text>
      </Pressable>

      <Text style={styles.label}>Your Categories</Text>

      {categories.map((item) => (
        <View key={item.id} style={styles.categoryRow}>
          <Text style={styles.categoryName}>{item.name}</Text>

          <Pressable
            onPress={() => handleDeleteCategory(item.id, item.name)}
          >
            <Text style={styles.deleteText}>Delete</Text>
          </Pressable>
        </View>
      ))}

      {categories.length === 0 && (
        <Text style={styles.emptyText}>No categories found.</Text>
      )}

      <Pressable style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>Back</Text>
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
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 20,
    marginBottom: 10,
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
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 6,
    padding: 12,
    fontSize: 15,
  },
  addButton: {
    backgroundColor: '#286B42',
    padding: 14,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 15,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 6,
    padding: 13,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 15,
    color: '#333333',
  },
  deleteText: {
    color: '#C0392B',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#777777',
    marginTop: 10,
  },
  backButton: {
    borderWidth: 1,
    borderColor: '#286B42',
    padding: 13,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 25,
  },
  backButtonText: {
    color: '#286B42',
    fontWeight: 'bold',
  },
});
