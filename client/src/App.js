import React, { useState, useEffect } from 'react';
import ThemeSelector from './components/ThemeSelector';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import Summary from './components/Summary';
import ExpenseChart from './components/ExpenseChart';
import Filters from './components/Filters';
import { getExpenses, createExpense, updateExpense, deleteExpense } from './services/api';
import './styles/App.css';

// This component handles the main app when logged in
function ExpenseTrackerApp() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    dateRange: 'all',
    customStartDate: null,
    customEndDate: null
  });
  const { user, logout } = useAuth();

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const data = await getExpenses();
      setExpenses(data);
      setError(null);
    } catch (err) {
      console.error('Load error:', err);
      setError('Failed to load expenses. Please make sure you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (expenseData) => {
    try {
      const newExpense = await createExpense(expenseData);
      setExpenses([newExpense, ...expenses]);
    } catch (err) {
      console.error('Add error:', err);
      setError(err.response?.data?.error || 'Failed to add expense');
    }
  };

  const handleEditExpense = async (id, expenseData) => {
    try {
      const updatedExpense = await updateExpense(id, expenseData);
      setExpenses(expenses.map(exp => exp.id === id ? updatedExpense : exp));
      setEditingExpense(null);
    } catch (err) {
      console.error('Edit error:', err);
      setError(err.response?.data?.error || 'Failed to update expense');
    }
  };

  const handleDeleteExpense = async (id) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      try {
        await deleteExpense(id);
        setExpenses(expenses.filter(exp => exp.id !== id));
      } catch (err) {
        console.error('Delete error:', err);
        setError('Failed to delete expense');
      }
    }
  };

  const filterExpenses = () => {
    let filtered = [...expenses];

    if (filters.category) {
      filtered = filtered.filter(exp => exp.category === filters.category);
    }

    const now = new Date();
    switch (filters.dateRange) {
      case 'this-month':
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        filtered = filtered.filter(exp => new Date(exp.date) >= startOfMonth);
        break;
      case 'last-month':
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        filtered = filtered.filter(exp => {
          const expDate = new Date(exp.date);
          return expDate >= lastMonth && expDate <= endOfLastMonth;
        });
        break;
      case 'custom':
        if (filters.customStartDate) {
          filtered = filtered.filter(exp => new Date(exp.date) >= filters.customStartDate);
        }
        if (filters.customEndDate) {
          filtered = filtered.filter(exp => new Date(exp.date) <= filters.customEndDate);
        }
        break;
      default:
        break;
    }

    return filtered;
  };

  const filteredExpenses = filterExpenses();

  if (loading) {
    return <div className="loading">Loading your expenses...</div>;
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1>💰 Expense Tracker</h1>
          <div className="user-info">
            <span>Welcome, {user?.username}!</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </div>
      </header>

      <div className="container">
        {error && <div className="error-message">{error}</div>}
        
        <div className="main-layout">
          <div className="left-column">
            <ExpenseForm
              onSubmit={editingExpense ? 
                (data) => handleEditExpense(editingExpense.id, data) : 
                handleAddExpense
              }
              editingExpense={editingExpense}
              onCancel={() => setEditingExpense(null)}
            />
            
            <Filters filters={filters} setFilters={setFilters} />
            
            <Summary expenses={filteredExpenses} />
          </div>

          <div className="right-column">
            <ExpenseChart expenses={filteredExpenses} />
            
            <ExpenseList
              expenses={filteredExpenses}
              onEdit={setEditingExpense}
              onDelete={handleDeleteExpense}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// This component handles authentication routing
function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!isAuthenticated) {
    return showRegister ? (
      <Register onSwitchToLogin={() => setShowRegister(false)} />
    ) : (
      <Login onSwitchToRegister={() => setShowRegister(true)} />
    );
  }

  return <ExpenseTrackerApp />;
}

// Main App component with AuthProvider
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;