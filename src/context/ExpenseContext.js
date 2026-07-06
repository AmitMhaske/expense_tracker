import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { expenseReducer, initialState } from '../reducers/expenseReducer';

const STORAGE_KEY = 'expense-tracker-data';

const ExpenseContext = createContext(null);

const initializeState = () => {
  if (typeof window === 'undefined') {
    return initialState;
  }

  const savedExpenses = window.localStorage.getItem(STORAGE_KEY);
  if (!savedExpenses) {
    return initialState;
  }

  try {
    return {
      ...initialState,
      expenses: JSON.parse(savedExpenses),
    };
  } catch (error) {
    console.error('Unable to restore expenses from storage', error);
    return initialState;
  }
};

export function ExpenseProvider({ children }) {
  const [state, dispatch] = useReducer(expenseReducer, undefined, initializeState);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.expenses));
  }, [state.expenses]);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenseContext() {
  const context = useContext(ExpenseContext);

  if (!context) {
    throw new Error('useExpenseContext must be used within an ExpenseProvider');
  }

  return context;
}
