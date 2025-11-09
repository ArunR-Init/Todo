import { StatusBar } from 'expo-status-bar';
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  ScrollView,
  Switch,
} from 'react-native';
import { initDatabase, getAllTodos, addTodo, toggleTodo, deleteTodo, updateTodo, searchTodos, getStats } from './database';

// Categories with colors
const CATEGORIES = {
  'Work': '#FF6B6B',
  'Personal': '#4ECDC4',
  'Shopping': '#FFE66D',
  'Health': '#95E1D3',
  'Other': '#A8E6CF',
};

const PRIORITIES = ['High', 'Medium', 'Low'];

export default function App() {
  const [todos, setTodos] = useState([]);
  const [inputText, setInputText] = useState('');
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Personal');
  const [selectedPriority, setSelectedPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState(null);
  const [filterCategory, setFilterCategory] = useState('All');
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0 });
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize database and load todos
  useEffect(() => {
    const init = async () => {
      await initDatabase();
      await loadTodos();
      await loadStats();
    };
    init();
  }, []);

  const loadTodos = async () => {
    const allTodos = await getAllTodos();
    console.log('Loaded todos:', JSON.stringify(allTodos));
    setTodos(allTodos);
  };

  const loadStats = async () => {
    const statistics = await getStats();
    setStats(statistics);
  };

  const handleAddTodo = async () => {
    if (inputText.trim() === '') {
      Alert.alert('Error', 'Please enter a todo item');
      return;
    }

    // Use the filtered category if one is selected (not 'All')
    const categoryToUse = filterCategory !== 'All' ? filterCategory : selectedCategory;
    
    const id = await addTodo(inputText.trim(), categoryToUse, selectedPriority, dueDate, notes);
    if (id) {
      resetForm();
      setShowAddModal(false);
      await loadTodos();
      await loadStats();
    }
  };

  const handleUpdateTodo = async () => {
    if (!selectedTodo) return;
    
    const success = await updateTodo(
      selectedTodo.id,
      inputText,
      selectedCategory,
      selectedPriority,
      dueDate,
      notes
    );
    
    if (success) {
      resetForm();
      setShowDetailModal(false);
      setSelectedTodo(null);
      await loadTodos();
    }
  };

  const handleToggleTodo = async (id) => {
    await toggleTodo(id);
    await loadTodos();
    await loadStats();
  };

  const handleDeleteTodo = (id) => {
    Alert.alert(
      'Delete Todo',
      'Are you sure you want to delete this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTodo(id);
            await loadTodos();
            await loadStats();
            setShowDetailModal(false);
          },
        },
      ]
    );
  };

  const handleSearch = async (text) => {
    setSearchText(text);
    if (text.trim() === '') {
      await loadTodos();
    } else {
      const results = await searchTodos(text);
      setTodos(results);
    }
  };

  const openDetailModal = (item) => {
    setSelectedTodo(item);
    setInputText(item.text);
    setSelectedCategory(item.category || 'Personal');
    setSelectedPriority(item.priority || 'Medium');
    setDueDate(item.due_date || '');
    setNotes(item.notes || '');
    setShowDetailModal(true);
  };

  const resetForm = () => {
    setInputText('');
    // If a category filter is active (not 'All'), use that as default
    setSelectedCategory(filterCategory !== 'All' ? filterCategory : 'Personal');
    setSelectedPriority('Medium');
    setDueDate('');
    setNotes('');
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'High': return '#FF4444';
      case 'Medium': return '#FFA500';
      case 'Low': return '#4CAF50';
      default: return '#999';
    }
  };

  const filteredTodos = filterCategory === 'All' 
    ? todos 
    : todos.filter(t => t.category === filterCategory);

  const theme = isDarkMode ? darkTheme : lightTheme;

  const renderTodo = ({ item }) => {
    if (!item || !item.text) return null;
    
    const categoryColor = CATEGORIES[item.category] || CATEGORIES['Other'];
    const priorityColor = getPriorityColor(item.priority);
    
    return (
      <TouchableOpacity onPress={() => openDetailModal(item)}>
        <View style={[styles.todoItem, { backgroundColor: theme.cardBg, borderLeftColor: categoryColor }]}>
          <TouchableOpacity
            style={styles.todoContent}
            onPress={() => handleToggleTodo(item.id)}
          >
            <View style={[styles.checkbox, item.completed && styles.checkboxChecked, { borderColor: categoryColor }]}>
              {item.completed ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <View style={styles.todoTextContainer}>
              <Text style={[styles.todoText, item.completed && styles.todoTextCompleted, { color: theme.text }]}>
                {String(item.text)}
              </Text>
              <View style={styles.todoMeta}>
                <Text style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
                  {item.category}
                </Text>
                <View style={[styles.priorityDot, { backgroundColor: priorityColor }]} />
                {item.due_date && (
                  <Text style={[styles.dueDate, { color: theme.textSecondary }]}>
                    📅 {item.due_date}
                  </Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteTodo(item.id)}
          >
            <Text style={styles.deleteButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.bg }]}
    >
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      
      <View style={[styles.header, { backgroundColor: theme.primary }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.title}>My Todos</Text>
            <Text style={styles.subtitle}>
              {String(todos.filter(t => !t.completed).length)} remaining
            </Text>
          </View>
          <View style={styles.headerButtons}>
            <TouchableOpacity onPress={() => setShowStatsModal(true)} style={styles.iconButton}>
              <Text style={styles.iconText}>📊</Text>
            </TouchableOpacity>
            <Switch
              value={isDarkMode}
              onValueChange={setIsDarkMode}
              trackColor={{ false: "#767577", true: "#81b0ff" }}
              thumbColor={isDarkMode ? "#f5dd4b" : "#f4f3f4"}
            />
          </View>
        </View>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: theme.cardBg }]}>
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search todos..."
          placeholderTextColor={theme.textSecondary}
          value={searchText}
          onChangeText={handleSearch}
        />
        <Text style={styles.searchIcon}>🔍</Text>
      </View>

      {/* Category Filter */}
      <View style={styles.filterWrapper}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.filterContainer}
          contentContainerStyle={styles.filterContentContainer}
        >
          <TouchableOpacity
            style={[
              styles.filterChip,
              filterCategory === 'All' && [styles.filterChipActive, { backgroundColor: theme.primary }]
            ]}
            onPress={() => setFilterCategory('All')}
          >
            <Text style={[
              styles.filterChipText,
              { color: filterCategory === 'All' ? '#fff' : theme.text },
              filterCategory === 'All' && styles.filterChipTextActive
            ]}>
              All
            </Text>
          </TouchableOpacity>
          {Object.keys(CATEGORIES).map(category => (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterChip,
                { 
                  borderColor: CATEGORIES[category],
                  backgroundColor: filterCategory === category ? CATEGORIES[category] : theme.cardBg 
                }
              ]}
              onPress={() => setFilterCategory(category)}
            >
              <Text style={[
                styles.filterChipText,
                { color: filterCategory === category ? '#fff' : theme.text },
                filterCategory === category && styles.filterChipTextActive
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Todo List */}
      <FlatList
        data={filteredTodos}
        renderItem={renderTodo}
        keyExtractor={(item) => item.id.toString()}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            No todos yet. Add one below!
          </Text>
        }
      />

      {/* Add Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={() => setShowAddModal(true)}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Add/Edit Todo Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalScrollContent}>
            <View style={[styles.modalContent, { backgroundColor: theme.cardBg }]}>
              <View style={styles.modalHeader}>
                <TouchableOpacity 
                  onPress={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  style={styles.backButton}
                >
                  <Text style={[styles.backButtonText, { color: theme.primary }]}>← Back</Text>
                </TouchableOpacity>
                <Text style={[styles.modalTitle, { color: theme.text, marginBottom: 0, flex: 1, textAlign: 'center' }]}>
                  Add New Todo
                  {filterCategory !== 'All' && (
                    <Text style={[styles.modalSubtitle, { color: CATEGORIES[filterCategory] }]}>
                      {' '}→ {filterCategory}
                    </Text>
                  )}
                </Text>
                <View style={styles.backButtonPlaceholder} />
              </View>
              
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text }]}
                placeholder="What needs to be done?"
                placeholderTextColor={theme.textSecondary}
                value={inputText}
                onChangeText={setInputText}
              />

              <Text style={[styles.label, { color: theme.text }]}>Category</Text>
              <View style={styles.categoryPicker}>
                {Object.keys(CATEGORIES).map(category => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryOption,
                      { backgroundColor: CATEGORIES[category] },
                      selectedCategory === category && styles.categoryOptionSelected
                    ]}
                    onPress={() => setSelectedCategory(category)}
                  >
                    <Text style={styles.categoryOptionText}>{category}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.label, { color: theme.text }]}>Priority</Text>
              <View style={styles.priorityPicker}>
                {PRIORITIES.map(priority => (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.priorityOption,
                      { borderColor: getPriorityColor(priority) },
                      selectedPriority === priority && { backgroundColor: getPriorityColor(priority) }
                    ]}
                    onPress={() => setSelectedPriority(priority)}
                  >
                    <Text style={[
                      styles.priorityOptionText,
                      selectedPriority === priority && { color: '#fff' }
                    ]}>
                      {priority}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.label, { color: theme.text }]}>Due Date (optional)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text }]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textSecondary}
                value={dueDate}
                onChangeText={setDueDate}
              />

              <Text style={[styles.label, { color: theme.text }]}>Notes (optional)</Text>
              <TextInput
                style={[styles.textArea, { backgroundColor: theme.inputBg, color: theme.text }]}
                placeholder="Add any additional details..."
                placeholderTextColor={theme.textSecondary}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton, { backgroundColor: theme.primary }]}
                  onPress={handleAddTodo}
                >
                  <Text style={styles.saveButtonText}>Add Todo</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Detail Modal */}
      <Modal
        visible={showDetailModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalScrollContent}>
            <View style={[styles.modalContent, { backgroundColor: theme.cardBg }]}>
              <View style={styles.modalHeader}>
                <TouchableOpacity 
                  onPress={() => {
                    setShowDetailModal(false);
                    resetForm();
                    setSelectedTodo(null);
                  }}
                  style={styles.backButton}
                >
                  <Text style={[styles.backButtonText, { color: theme.primary }]}>← Back</Text>
                </TouchableOpacity>
                <Text style={[styles.modalTitle, { color: theme.text, marginBottom: 0, flex: 1, textAlign: 'center' }]}>Edit Todo</Text>
                <View style={styles.backButtonPlaceholder} />
              </View>
              
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text }]}
                placeholder="What needs to be done?"
                placeholderTextColor={theme.textSecondary}
                value={inputText}
                onChangeText={setInputText}
              />

              <Text style={[styles.label, { color: theme.text }]}>Category</Text>
              <View style={styles.categoryPicker}>
                {Object.keys(CATEGORIES).map(category => (
                  <TouchableOpacity
                    key={category}
                    style={[
                      styles.categoryOption,
                      { backgroundColor: CATEGORIES[category] },
                      selectedCategory === category && styles.categoryOptionSelected
                    ]}
                    onPress={() => setSelectedCategory(category)}
                  >
                    <Text style={styles.categoryOptionText}>{category}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.label, { color: theme.text }]}>Priority</Text>
              <View style={styles.priorityPicker}>
                {PRIORITIES.map(priority => (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.priorityOption,
                      { borderColor: getPriorityColor(priority) },
                      selectedPriority === priority && { backgroundColor: getPriorityColor(priority) }
                    ]}
                    onPress={() => setSelectedPriority(priority)}
                  >
                    <Text style={[
                      styles.priorityOptionText,
                      selectedPriority === priority && { color: '#fff' }
                    ]}>
                      {priority}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[styles.label, { color: theme.text }]}>Due Date</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text }]}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textSecondary}
                value={dueDate}
                onChangeText={setDueDate}
              />

              <Text style={[styles.label, { color: theme.text }]}>Notes</Text>
              <TextInput
                style={[styles.textArea, { backgroundColor: theme.inputBg, color: theme.text }]}
                placeholder="Add any additional details..."
                placeholderTextColor={theme.textSecondary}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setShowDetailModal(false);
                    resetForm();
                    setSelectedTodo(null);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton, { backgroundColor: theme.primary }]}
                  onPress={handleUpdateTodo}
                >
                  <Text style={styles.saveButtonText}>Update</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Statistics Modal */}
      <Modal
        visible={showStatsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowStatsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg }]}>
            <View style={styles.modalHeader}>
              <TouchableOpacity 
                onPress={() => setShowStatsModal(false)}
                style={styles.backButton}
              >
                <Text style={styles.backButtonText}>← Back</Text>
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: theme.text, marginBottom: 0 }]}>📊 Statistics</Text>
              <View style={styles.backButtonPlaceholder} />
            </View>
            
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: '#4ECDC4' }]}>
                <Text style={styles.statNumber}>{String(stats.total)}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#95E1D3' }]}>
                <Text style={styles.statNumber}>{String(stats.completed)}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: '#FFE66D' }]}>
                <Text style={styles.statNumber}>{String(stats.pending)}</Text>
                <Text style={styles.statLabel}>Pending</Text>
              </View>
            </View>

            <Text style={[styles.statsSubtitle, { color: theme.text }]}>
              Completion Rate: {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
            </Text>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const lightTheme = {
  bg: '#f5f5f5',
  cardBg: '#fff',
  inputBg: '#f5f5f5',
  primary: '#6200ee',
  text: '#333',
  textSecondary: '#999',
};

const darkTheme = {
  bg: '#121212',
  cardBg: '#1e1e1e',
  inputBg: '#2a2a2a',
  primary: '#bb86fc',
  text: '#ffffff',
  textSecondary: '#aaa',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    padding: 8,
  },
  iconText: {
    fontSize: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 16,
    color: '#e0e0e0',
    marginTop: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 15,
    marginBottom: 10,
    padding: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  searchIcon: {
    fontSize: 20,
    marginLeft: 10,
  },
  filterWrapper: {
    marginBottom: 10,
  },
  filterContainer: {
    flexGrow: 0,
  },
  filterContentContainer: {
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  filterChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    marginRight: 10,
    minWidth: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    borderWidth: 0,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterChipTextActive: {
    fontWeight: 'bold',
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 15,
    paddingBottom: 80,
  },
  todoItem: {
    flexDirection: 'row',
    borderRadius: 10,
    marginBottom: 10,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderLeftWidth: 4,
  },
  todoContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#6200ee',
    borderColor: '#6200ee',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  todoTextContainer: {
    flex: 1,
  },
  todoText: {
    fontSize: 16,
    marginBottom: 4,
  },
  todoTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  todoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  categoryBadge: {
    fontSize: 11,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dueDate: {
    fontSize: 12,
  },
  deleteButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  deleteButtonText: {
    color: '#ff3b30',
    fontSize: 24,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 50,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalScrollView: {
    width: '100%',
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  modalSubtitle: {
    fontSize: 18,
    fontWeight: 'normal',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 18,
    color: '#6200ee',
    fontWeight: 'bold',
  },
  backButtonPlaceholder: {
    width: 60,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 8,
  },
  input: {
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 10,
  },
  textArea: {
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  categoryPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  categoryOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    minWidth: 70,
    alignItems: 'center',
  },
  categoryOptionSelected: {
    borderWidth: 3,
    borderColor: '#fff',
  },
  categoryOptionText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  priorityPicker: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  priorityOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
  },
  priorityOptionText: {
    fontWeight: 'bold',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ddd',
  },
  cancelButtonText: {
    color: '#333',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#6200ee',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 20,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: '#fff',
    marginTop: 5,
  },
  statsSubtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
