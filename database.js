import * as SQLite from 'expo-sqlite';

// Open/create database
const db = SQLite.openDatabaseSync('todos.db');

// Initialize database with todos table
export const initDatabase = async () => {
  try {
    // Create table if not exists
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT NOT NULL,
        completed INTEGER DEFAULT 0,
        category TEXT DEFAULT 'Personal',
        priority TEXT DEFAULT 'Medium',
        due_date TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Check if migration is needed
    try {
      await db.getAllAsync('SELECT category FROM todos LIMIT 1');
    } catch (e) {
      // Columns don't exist, need to add them
      console.log('Migrating database schema...');
      await db.execAsync(`
        ALTER TABLE todos ADD COLUMN category TEXT DEFAULT 'Personal';
        ALTER TABLE todos ADD COLUMN priority TEXT DEFAULT 'Medium';
        ALTER TABLE todos ADD COLUMN due_date TEXT;
        ALTER TABLE todos ADD COLUMN notes TEXT;
      `);
      console.log('Database migration completed!');
    }
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

// Get all todos
export const getAllTodos = async () => {
  try {
    const todos = await db.getAllAsync('SELECT * FROM todos ORDER BY created_at DESC');
    return todos;
  } catch (error) {
    console.error('Error getting todos:', error);
    return [];
  }
};

// Add new todo
export const addTodo = async (text, category = 'Personal', priority = 'Medium', dueDate = null, notes = '') => {
  try {
    const result = await db.runAsync(
      'INSERT INTO todos (text, category, priority, due_date, notes) VALUES (?, ?, ?, ?, ?)', 
      [text, category, priority, dueDate, notes]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error adding todo:', error);
    return null;
  }
};

// Update todo
export const updateTodo = async (id, text, category, priority, dueDate, notes) => {
  try {
    await db.runAsync(
      'UPDATE todos SET text = ?, category = ?, priority = ?, due_date = ?, notes = ? WHERE id = ?',
      [text, category, priority, dueDate, notes, id]
    );
    return true;
  } catch (error) {
    console.error('Error updating todo:', error);
    return false;
  }
};

// Search todos
export const searchTodos = async (searchText) => {
  try {
    const todos = await db.getAllAsync(
      'SELECT * FROM todos WHERE text LIKE ? OR notes LIKE ? ORDER BY created_at DESC',
      [`%${searchText}%`, `%${searchText}%`]
    );
    return todos;
  } catch (error) {
    console.error('Error searching todos:', error);
    return [];
  }
};

// Get todos by category
export const getTodosByCategory = async (category) => {
  try {
    const todos = await db.getAllAsync(
      'SELECT * FROM todos WHERE category = ? ORDER BY created_at DESC',
      [category]
    );
    return todos;
  } catch (error) {
    console.error('Error getting todos by category:', error);
    return [];
  }
};

// Get statistics
export const getStats = async () => {
  try {
    const total = await db.getFirstAsync('SELECT COUNT(*) as count FROM todos');
    const completed = await db.getFirstAsync('SELECT COUNT(*) as count FROM todos WHERE completed = 1');
    const byCategory = await db.getAllAsync('SELECT category, COUNT(*) as count FROM todos GROUP BY category');
    const byPriority = await db.getAllAsync('SELECT priority, COUNT(*) as count FROM todos GROUP BY priority');
    
    return {
      total: total.count,
      completed: completed.count,
      pending: total.count - completed.count,
      byCategory,
      byPriority
    };
  } catch (error) {
    console.error('Error getting stats:', error);
    return { total: 0, completed: 0, pending: 0, byCategory: [], byPriority: [] };
  }
};

// Toggle todo completion
export const toggleTodo = async (id) => {
  try {
    await db.runAsync(
      'UPDATE todos SET completed = NOT completed WHERE id = ?',
      [id]
    );
    return true;
  } catch (error) {
    console.error('Error toggling todo:', error);
    return false;
  }
};

// Delete todo
export const deleteTodo = async (id) => {
  try {
    await db.runAsync('DELETE FROM todos WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Error deleting todo:', error);
    return false;
  }
};

export default db;
