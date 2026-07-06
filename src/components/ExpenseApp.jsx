import { useCallback, useEffect } from 'react';
import { Box, Button, Container, Paper, Typography } from '@mui/material';
import * as XLSX from 'xlsx';
import { useExpenseContext } from '../context/ExpenseContext';
import { loadExpenses, createExpense, updateExpense, deleteExpense, uploadExpenses } from '../services/expenseApi';
import ExpenseForm from './ExpenseForm';
import ExpenseTable from './ExpenseTable';
import ExpenseUploadPanel from './ExpenseUploadPanel';

export default function ExpenseApp() {
  const { state, dispatch } = useExpenseContext();
  const { expenses, view, editingId, formData, uploadMessage } = state;

  useEffect(() => {
    let active = true;

    async function hydrateExpenses() {
      const nextExpenses = await loadExpenses();
      if (active) {
        dispatch({ type: 'LOAD_EXPENSES', payload: nextExpenses });
      }
    }

    hydrateExpenses();

    return () => {
      active = false;
    };
  }, [dispatch]);

  const handleOpenNew = useCallback(() => {
    dispatch({ type: 'OPEN_NEW_FORM' });
  }, [dispatch]);

  const handleEdit = useCallback(
    (expense) => {
      dispatch({ type: 'START_EDIT', payload: expense });
    },
    [dispatch]
  );

  const handleDelete = useCallback(
    async (id) => {
      if (window.confirm('Delete this expense?')) {
        const nextExpenses = await deleteExpense(id);
        dispatch({ type: 'LOAD_EXPENSES', payload: nextExpenses });
      }
    },
    [dispatch]
  );

  const handleFieldChange = useCallback(
    (event) => {
      const { name, value } = event.target;
      dispatch({ type: 'UPDATE_FORM_FIELD', payload: { name, value } });
    },
    [dispatch]
  );

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      console.log('Inside ExpenseApp');
      console.log('Submitting form data:', formData);
      const nextExpense = {
        ...formData,
        month: formData.month.trim() || new Date(formData.date).toLocaleString('en-US', { month: 'long' }),
        paid: Number(formData.paid) || 0,
      };
      console.log('Normalized expense data:', nextExpense);
      const nextExpenses = editingId
        ? await updateExpense(nextExpense, editingId)
        : await createExpense(nextExpense);

      dispatch({ type: 'LOAD_EXPENSES', payload: nextExpenses });
      dispatch({ type: 'CANCEL_FORM' });
    },
    [dispatch, editingId, formData]
  );

  const handleCancel = useCallback(() => {
    dispatch({ type: 'CANCEL_FORM' });
  }, [dispatch]);

  const handleUpload = useCallback(
    (file) => {
      if (!file) {
        return;
      }

      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const workbook = XLSX.read(event.target.result, { type: 'array' });
          const firstSheet = workbook.SheetNames[0];
          const sheet = workbook.Sheets[firstSheet];
          const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

          const normalizedExpenses = rows
            .map((row, index) => ({
              id: '1',
              date: row.date || row.Date || '',
              month: row.month || row.Month || '',
              category: row.category || row.Category || '',
              description: row.description || row.Description || '',
              paymentMode: row.paymentMode || row['payment mode'] || row['Payment Mode'] || '',
              paid: Number(row.paid || row.Paid || 0),
            }))
            .filter((expense) => expense.description || expense.category || expense.paid);

          if (normalizedExpenses.length) {
            const result = await uploadExpenses(normalizedExpenses);
            dispatch({ type: 'LOAD_EXPENSES', payload: result.expenses });
            dispatch({ type: 'SET_UPLOAD_MESSAGE', payload: result.message });
          } else {
            dispatch({ type: 'SET_UPLOAD_MESSAGE', payload: 'No importable rows were found in that file.' });
          }
        } catch (error) {
          dispatch({ type: 'SET_UPLOAD_MESSAGE', payload: 'The selected file could not be parsed. Please try a CSV or Excel file.' });
        }
      };

      reader.readAsArrayBuffer(file);
    },
    [dispatch]
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Paper elevation={0} sx={{ p: { xs: 3, md: 4 }, borderRadius: 4, background: 'linear-gradient(135deg, #f8fbff 0%, #eef2ff 100%)' }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' }, gap: 2, mb: 4 }}>
          <Box>
            <Typography variant="overline" color="primary" sx={{ letterSpacing: 2 }}>
              Expense tracker
            </Typography>
            <Typography variant="h4" component="h1" gutterBottom>
              Manage expenses with a cleaner workflow.
            </Typography>
            <Typography color="text.secondary">
              Create, edit, and import expense records with a modern React and Material UI experience.
            </Typography>
          </Box>
          <Button variant="contained" onClick={handleOpenNew}>
            New Expense
          </Button>
        </Box>

        {view === 'list' ? (
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, alignItems: 'flex-start', gap: 3 }}>
            <ExpenseUploadPanel uploadMessage={uploadMessage} onOpenNew={handleOpenNew} onUpload={handleUpload} />
            <ExpenseTable expenses={expenses} onEdit={handleEdit} onDelete={handleDelete} />
          </Box>
        ) : (
          <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}>
            <Typography variant="h5" gutterBottom>
              {editingId ? 'Update expense details' : 'Create a new expense'}
            </Typography>
            <ExpenseForm
              editingId={editingId}
              formData={formData}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              onFieldChange={handleFieldChange}
            />
          </Paper>
        )}
      </Paper>
    </Container>
  );
}
