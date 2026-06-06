import React from 'react';

const ExpenseList = ({ expenses, onEdit, onDelete }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (expenses.length === 0) {
    return (
      <div className="expense-list">
        <h2>📋 Recent Transactions</h2>
        <div className="empty-state">
          <p>✨ No transactions yet</p>
          <p>Add your first expense to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="expense-list">
      <h2>📋 Recent Transactions ({expenses.length})</h2>
      <div className="expense-table-container">
        <table className="expense-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map(expense => (
              <tr key={expense.id}>
                <td>{formatDate(expense.date)}</td>
                <td>
                  <span className={`category-badge category-${expense.category.toLowerCase()}`}>
                    {expense.category}
                  </span>
                </td>
                <td>{expense.note || '—'}</td>
                <td className="amount">{formatCurrency(expense.amount)}</td>
                <td className="actions">
                  <button onClick={() => onEdit(expense)} className="btn-edit">
                    Edit
                  </button>
                  <button onClick={() => onDelete(expense.id)} className="btn-delete">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExpenseList;