
import * as SQLite from 'expo-sqlite';

// Open the local database
const dbPromise = SQLite.openDatabaseAsync('expense-tracker.db');

let initializationPromise;

// Initialize database and create tables
export function initializeDatabase() {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      const db = await dbPromise;

      // Transactions table
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
          amount REAL NOT NULL CHECK(amount > 0),
          description TEXT NOT NULL,
          category TEXT NOT NULL,
          payment_method TEXT NOT NULL,
          date TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Lending and borrowing table
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS loans (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          loan_type TEXT NOT NULL CHECK(loan_type IN ('lent', 'borrowed')),
          person_name TEXT NOT NULL,
          amount REAL NOT NULL CHECK(amount > 0),
          description TEXT NOT NULL,
          date TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending'
            CHECK(status IN ('pending', 'paid')),
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Categories table
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
          UNIQUE(name, type)
        );
      `);

      // Default expense categories
      const expenseCategories = [
        'Food',
        'Travel',
        'Shopping',
        'Entertainment',
        'Bills',
        'Others',
      ];

      for (const name of expenseCategories) {
        await db.runAsync(
          `INSERT OR IGNORE INTO categories (name, type)
           VALUES (?, 'expense')`,
          name
        );
      }

      // Default income categories
      const incomeCategories = [
        'Salary',
        'Allowance',
        'Gift',
        'Others',
      ];

      for (const name of incomeCategories) {
        await db.runAsync(
          `INSERT OR IGNORE INTO categories (name, type)
           VALUES (?, 'income')`,
          name
        );
      }

      console.log('Database initialized successfully!');
    })();
  }

  return initializationPromise;
}

// Get database after initialization
async function getDatabase() {
  await initializeDatabase();
  return dbPromise;
}

// ---------------- TRANSACTIONS ----------------

// Add transaction
export async function addTransaction(transaction) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `INSERT INTO transactions
    (type, amount, description, category, payment_method, date)
    VALUES (?, ?, ?, ?, ?, ?)`,
    transaction.type,
    transaction.amount,
    transaction.description,
    transaction.category,
    transaction.payment_method,
    transaction.date
  );

  return result.lastInsertRowId;
}

// Get transactions
export async function getTransactions() {
  const db = await getDatabase();

  return await db.getAllAsync(
    `SELECT * FROM transactions ORDER BY date DESC, id DESC`
  );
}

// Update transaction
export async function updateTransaction(id, transaction) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `UPDATE transactions
     SET type = ?,
         amount = ?,
         description = ?,
         category = ?,
         payment_method = ?,
         date = ?
     WHERE id = ?`,
    transaction.type,
    transaction.amount,
    transaction.description,
    transaction.category,
    transaction.payment_method,
    transaction.date,
    id
  );

  return result.changes;
}

// Delete transaction
export async function deleteTransaction(id) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `DELETE FROM transactions WHERE id = ?`,
    id
  );

  return result.changes;
}

// ---------------- LENDING AND BORROWING ----------------

// Add loan
export async function addLoan(loan) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `INSERT INTO loans
    (loan_type, person_name, amount, description, date, status)
    VALUES (?, ?, ?, ?, ?, ?)`,
    loan.loan_type,
    loan.person_name,
    loan.amount,
    loan.description,
    loan.date,
    loan.status || 'pending'
  );

  return result.lastInsertRowId;
}

// Get loans
export async function getLoans() {
  const db = await getDatabase();

  return await db.getAllAsync(
    `SELECT * FROM loans ORDER BY date DESC, id DESC`
  );
}

// Update loan
export async function updateLoan(id, loan) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `UPDATE loans
     SET loan_type = ?,
         person_name = ?,
         amount = ?,
         description = ?,
         date = ?,
         status = ?
     WHERE id = ?`,
    loan.loan_type,
    loan.person_name,
    loan.amount,
    loan.description,
    loan.date,
    loan.status,
    id
  );

  return result.changes;
}

// Update loan status
export async function updateLoanStatus(id, status) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `UPDATE loans SET status = ? WHERE id = ?`,
    status,
    id
  );

  return result.changes;
}

// Delete loan
export async function deleteLoan(id) {
  const db = await getDatabase();

  const result = await db.runAsync(
    `DELETE FROM loans WHERE id = ?`,
    id
  );

  return result.changes;
}

// ---------------- CATEGORIES ----------------

// Get categories for income or expense
export async function getCategories(type) {
  const db = await getDatabase();

  return await db.getAllAsync(
    `SELECT * FROM categories
     WHERE type = ?
     ORDER BY name COLLATE NOCASE ASC`,
    type
  );
}

// Add category
export async function addCategory(name, type) {
  const db = await getDatabase();

  const cleanName = name.trim();

  const existing = await db.getFirstAsync(
    `SELECT id FROM categories
     WHERE LOWER(name) = LOWER(?) AND type = ?`,
    cleanName,
    type
  );

  if (existing) {
    return false;
  }

  await db.runAsync(
    `INSERT INTO categories (name, type)
     VALUES (?, ?)`,
    cleanName,
    type
  );

  return true;
}

// Delete category if it is not used
export async function deleteCategory(id) {
  const db = await getDatabase();

  const category = await db.getFirstAsync(
    `SELECT name, type FROM categories WHERE id = ?`,
    id
  );

  if (!category) {
    return false;
  }

  const used = await db.getFirstAsync(
    `SELECT id FROM transactions
     WHERE category = ? AND type = ?
     LIMIT 1`,
    category.name,
    category.type
  );

  if (used) {
    return false;
  }

  await db.runAsync(
    `DELETE FROM categories WHERE id = ?`,
    id
  );

  return true;
}
