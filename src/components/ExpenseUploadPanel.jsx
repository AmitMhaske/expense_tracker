import { Button, Paper, Typography } from '@mui/material';

export default function ExpenseUploadPanel({ uploadMessage, onOpenNew, onUpload }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, minWidth: { md: 300 }, maxWidth: { md: 360 } }}>
      <Typography variant="h6" gutterBottom>
        Import or add expenses
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Upload a spreadsheet or add records manually from the form.
      </Typography>

      <Button component="label" variant="contained" fullWidth sx={{ mb: 2 }}>
        Upload Excel / CSV
        <input hidden type="file" accept=".csv,.xls,.xlsx" onChange={(event) => onUpload(event.target.files?.[0])} />
      </Button>

      {uploadMessage ? (
        <Typography color="success.main" sx={{ mb: 2 }}>
          {uploadMessage}
        </Typography>
      ) : null}

      <Button variant="outlined" fullWidth onClick={onOpenNew}>
        Add Expense
      </Button>
    </Paper>
  );
}
