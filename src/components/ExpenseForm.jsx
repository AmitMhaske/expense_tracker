import { Box, Button, FormControl, InputLabel, MenuItem, Select, Stack, TextField } from '@mui/material';

const MONTH_OPTIONS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const CATEGORY_OPTIONS = [
  'Food',
  'Transport',
  'Housing',
  'Utilities',
  'Healthcare',
  'Shopping',
  'Entertainment',
  'Education',
  'Travel',
  'Insurance',
  'EMI/Loans',
  'Investment',
  'Family',
  'Gifts',
  'Others',
];

const PAYMENT_MODE_OPTIONS = ['Cash', 'UPI', 'Credit Card', 'Debit Card', 'Net Banking'];

export default function ExpenseForm({ editingId, formData, onSubmit, onCancel, onFieldChange }) {
  return (
    <Box component="form" onSubmit={onSubmit} sx={{ mt: 3 }}>
      <Stack spacing={2.5}>
        {editingId ? (
          <TextField label="ID" name="id" value={formData.id} disabled fullWidth />
        ) : null}

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <TextField
            label="Date"
            name="date"
            type="date"
            value={formData.date}
            onChange={onFieldChange}
            required
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
          <FormControl fullWidth required>
            <InputLabel id="month-label">Month</InputLabel>
            <Select
              labelId="month-label"
              id="month"
              name="month"
              value={formData.month}
              label="Month"
              onChange={onFieldChange}
            >
              {MONTH_OPTIONS.map((month) => (
                <MenuItem key={month} value={month}>
                  {month}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <FormControl fullWidth required>
            <InputLabel id="category-label">Category</InputLabel>
            <Select
              labelId="category-label"
              id="category"
              name="category"
              value={formData.category}
              label="Category"
              onChange={onFieldChange}
            >
              {CATEGORY_OPTIONS.map((category) => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth required>
            <InputLabel id="payment-mode-label">Payment Mode</InputLabel>
            <Select
              labelId="payment-mode-label"
              id="paymentMode"
              name="paymentMode"
              value={formData.paymentMode}
              label="Payment Mode"
              onChange={onFieldChange}
            >
              {PAYMENT_MODE_OPTIONS.map((mode) => (
                <MenuItem key={mode} value={mode}>
                  {mode}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        <TextField label="Description" name="description" value={formData.description} onChange={onFieldChange} required fullWidth />
        <TextField
          label="Paid Amount"
          name="paid"
          type="number"
          min="0"
          step="0.01"
          value={formData.paid}
          onChange={onFieldChange}
          required
          fullWidth
        />

        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button variant="outlined" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="contained">
            Save Expense
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}
