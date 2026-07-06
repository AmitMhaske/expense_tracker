import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeEach(() => {
  window.localStorage.clear();
  delete process.env.REACT_APP_API_URL;
});

test('loads expenses from a REST endpoint when configured', async () => {
  process.env.REACT_APP_API_URL = 'https://example.com/api/expenses';
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => [
      {
        id: 'API-1',
        date: '2026-07-06',
        month: 'July',
        category: 'Food',
        description: 'Lunch',
        paymentMode: 'Card',
        paid: 18,
      },
    ],
  });

  render(<App />);

  expect(await screen.findByText('Lunch')).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith('https://example.com/api/expenses', expect.objectContaining({ method: 'GET' }));
});

test('sends nested payload shape for new expenses', async () => {
  process.env.REACT_APP_API_URL = 'https://example.com/api/expenses';
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({ ok: true, json: async () => [] })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 1 }) });

  render(<App />);

  await userEvent.click(screen.getByRole('button', { name: /add expense/i }));
  await userEvent.type(screen.getByLabelText(/date/i), '2026-05-07');
  await userEvent.type(screen.getByLabelText(/month/i), 'July');
  await userEvent.type(screen.getByLabelText(/category/i), 'Groceries');
  await userEvent.type(screen.getByLabelText(/description/i), 'Dmart');
  await userEvent.type(screen.getByLabelText(/payment mode/i), 'UPI');
  await userEvent.type(screen.getByLabelText(/paid amount/i), '3000');
  await userEvent.click(screen.getByRole('button', { name: /save expense/i }));

  const firstCreateCall = global.fetch.mock.calls[1];
  expect(firstCreateCall).toBeDefined();

  const body = JSON.parse(firstCreateCall[1].body);
  expect(body).toMatchObject({
    date: '2026-05-07',
    month: { month: 'July' },
    category: { name: 'Groceries' },
    description: { description: 'Dmart' },
    payementMode: { name: 'UPI' },
    paid: { price: 3000 },
  });
  expect(body.id).toBeUndefined();
});

test('adds a new expense and shows it in the table', async () => {
  render(<App />);

  await userEvent.click(screen.getByRole('button', { name: /add expense/i }));
  await userEvent.type(screen.getByLabelText(/date/i), '2026-07-06');
  await userEvent.type(screen.getByLabelText(/month/i), 'July');
  await userEvent.type(screen.getByLabelText(/category/i), 'Groceries');
  await userEvent.type(screen.getByLabelText(/description/i), 'Weekly groceries');
  await userEvent.type(screen.getByLabelText(/payment mode/i), 'Card');
  await userEvent.type(screen.getByLabelText(/paid amount/i), '125');
  await userEvent.click(screen.getByRole('button', { name: /save expense/i }));

  expect(await screen.findByText('Weekly groceries')).toBeInTheDocument();
  expect(await screen.findByText('$125')).toBeInTheDocument();
});

test('edits an existing expense and keeps the id field disabled', async () => {
  render(<App />);

  await userEvent.click(screen.getByRole('button', { name: /add expense/i }));
  await userEvent.type(screen.getByLabelText(/date/i), '2026-07-06');
  await userEvent.type(screen.getByLabelText(/month/i), 'July');
  await userEvent.type(screen.getByLabelText(/category/i), 'Travel');
  await userEvent.type(screen.getByLabelText(/description/i), 'Train ticket');
  await userEvent.type(screen.getByLabelText(/payment mode/i), 'Cash');
  await userEvent.type(screen.getByLabelText(/paid amount/i), '40');
  await userEvent.click(screen.getByRole('button', { name: /save expense/i }));

  await userEvent.click(screen.getByRole('button', { name: /edit/i }));
  expect(screen.getByLabelText(/^id$/i)).toBeDisabled();

  await userEvent.clear(screen.getByLabelText(/description/i));
  await userEvent.type(screen.getByLabelText(/description/i), 'Metro ticket');
  await userEvent.click(screen.getByRole('button', { name: /save expense/i }));

  expect(await screen.findByText('Metro ticket')).toBeInTheDocument();
  expect(screen.queryByText('Train ticket')).not.toBeInTheDocument();
});
