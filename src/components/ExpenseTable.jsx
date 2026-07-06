import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

export default function ExpenseTable({ expenses, onEdit, onDelete }) {
  if (!expenses.length) {
    return (
      <Paper variant="outlined" sx={{ p: 3, flex: 1 }}>
        <Typography color="text.secondary">No expenses saved yet. Add your first entry above.</Typography>
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} sx={{ flex: 1 }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Month</TableCell>
            <TableCell>Category</TableCell>
            <TableCell>Description</TableCell>
            <TableCell>Payment Mode</TableCell>
            <TableCell>Paid</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {expenses.map((expense) => (
            <TableRow key={expense.id} hover>
              <TableCell>{expense.id}</TableCell>
              <TableCell>{expense.date}</TableCell>
              <TableCell>{expense.month}</TableCell>
              <TableCell>{expense.category}</TableCell>
              <TableCell>{expense.description}</TableCell>
              <TableCell>{expense.paymentMode}</TableCell>
              <TableCell>${expense.paid}</TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="outlined" onClick={() => onEdit(expense)}>
                    Edit
                  </Button>
                  <Button size="small" color="error" variant="outlined" onClick={() => onDelete(expense.id)}>
                    Delete
                  </Button>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
