import './App.css';
import { ExpenseProvider } from './context/ExpenseContext';
import ExpenseApp from './components/ExpenseApp';

function App() {
  return (
    <ExpenseProvider>
      <ExpenseApp />
    </ExpenseProvider>
  );
}

export default App;
