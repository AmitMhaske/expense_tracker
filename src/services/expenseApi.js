const STORAGE_KEY = 'expense-tracker-data';
const REACT_APP_API_URL = `http://localhost:8080`; // Replace with your actual API URL
function readLocalExpenses() {
  if (typeof window === 'undefined') {
    return [];
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    return JSON.parse(raw);
  } catch (error) {
    console.error('Unable to parse expenses from storage', error);
    return [];
  }
}

function writeLocalExpenses(expenses) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function flattenExpense(expense) {
  const monthValue = expense.month?.month ?? expense.month ?? '';
  const categoryValue = expense.category?.name ?? expense.category ?? '';
  const descriptionValue = expense.description?.description ?? expense.description ?? '';
  const paymentModeValue = expense.payementMode?.name ?? expense.paymentMode?.name ?? expense.paymentMode ?? '';
  const paidValue = typeof expense.paid === 'object' ? Number(expense.paid.price || 0) : Number(expense.paid || 0);

  return {
    ...expense,
    month: monthValue,
    category: categoryValue,
    description: descriptionValue,
    paymentMode: paymentModeValue,
    paid: paidValue,
  };
}

function normalizeExpense(expense, index) {
  const flatExpense = flattenExpense(expense);
  console.log('Normalizing expense:', flatExpense);
  const baseId = flatExpense.id || `EXP-${Date.now()}-${index + 1}`;
  return {
    ...flatExpense,
    id: baseId,
    month: flatExpense.month || '',
    category: flatExpense.category || '',
    description: flatExpense.description || '',
    paymentMode: flatExpense.paymentMode || '',
    paid: Number(flatExpense.paid || 0),
  };
}

function buildExpensePayload(expense) {
  return {
    date: expense.date,
    month: { month: expense.month || '' },
    category: { name: expense.category || '' },
    description: { description: expense.description || '' },
    payementMode: { name: expense.paymentMode || '' },
    paid: { price: Number(expense.paid || 0) },
  };
}

function resolveBaseUrl() {
  const configuredUrl = REACT_APP_API_URL?.trim();
  if (!configuredUrl) {
    return null;
  }

  const normalized = configuredUrl.replace(/\/+$/, '');
  return normalized.replace(/\/(expenses|upload)$/i, '');
}

function resolveEndpoint(path) {
  const baseUrl = resolveBaseUrl();
  if (!baseUrl) {
    return null;
  }

  if (path === 'upload') {
    return `${baseUrl}/upload`;
  }

  return `${baseUrl}`;
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }


  const contentType = response.headers?.get?.('content-type') || '';
  if (typeof response.json === 'function' && (contentType.includes('application/json') || !contentType)) {
    return response.json();
  }

  if (typeof response.text === 'function') {
    return response.text();
  }
  console.log("Response received:", response);

  return response;
}

export async function loadExpenses() {
  const endpoint = resolveEndpoint('expenses');
  if (!endpoint) {
    return readLocalExpenses();
  }

  try {
    const payload = await requestJson(endpoint, { method: 'GET' });
    if (Array.isArray(payload)) {
      return payload.map(normalizeExpense);
    }

    if (payload?.data) {
      return payload.data.map(normalizeExpense);
    }

    return [];
  } catch (error) {
    console.error('Unable to load expenses from REST endpoint', error);
    return readLocalExpenses();
  }
}

export async function createExpense(expense) {
  const endpoint = resolveEndpoint('expenses');
  const normalizedExpense = normalizeExpense(expense, 0);

  if (!endpoint) {
    const currentExpenses = readLocalExpenses();
    const nextExpenses = [{ ...normalizedExpense, id: normalizedExpense.id || `EXP-${Date.now()}` }, ...currentExpenses];
    writeLocalExpenses(nextExpenses);
    return nextExpenses;
  }

  try {
    const payload = await requestJson(endpoint + '/expense/save-expense', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildExpensePayload(normalizedExpense)),
    });

    if (Array.isArray(payload)) {
      return payload.map(normalizeExpense);
    }

    if (payload?.data) {
      return payload.data.map(normalizeExpense);
    }

    return [normalizedExpense];
  } catch (error) {
    console.error('Unable to create expense via REST endpoint', error);
    const currentExpenses = readLocalExpenses();
    const nextExpenses = [{ ...normalizedExpense, id: normalizedExpense.id || `EXP-${Date.now()}` }, ...currentExpenses];
    writeLocalExpenses(nextExpenses);
    return nextExpenses;
  }
}

export async function updateExpense(expense, id) {
  const endpoint = resolveEndpoint('expenses');
  const normalizedExpense = normalizeExpense({ ...expense, id }, 0);

  if (!endpoint) {
    const currentExpenses = readLocalExpenses();
    const nextExpenses = currentExpenses.map((item) => (item.id === id ? normalizedExpense : item));
    writeLocalExpenses(nextExpenses);
    return nextExpenses;
  }

  try {
    const payload = await requestJson(`${endpoint}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildExpensePayload(normalizedExpense)),
    });

    if (Array.isArray(payload)) {
      return payload.map(normalizeExpense);
    }

    if (payload?.data) {
      return payload.data.map(normalizeExpense);
    }

    return [normalizedExpense];
  } catch (error) {
    console.error('Unable to update expense via REST endpoint', error);
    const currentExpenses = readLocalExpenses();
    const nextExpenses = currentExpenses.map((item) => (item.id === id ? normalizedExpense : item));
    writeLocalExpenses(nextExpenses);
    return nextExpenses;
  }
}

export async function deleteExpense(id) {
  const endpoint = resolveEndpoint('expenses');

  if (!endpoint) {
    const currentExpenses = readLocalExpenses();
    const nextExpenses = currentExpenses.filter((expense) => expense.id !== id);
    writeLocalExpenses(nextExpenses);
    return nextExpenses;
  }

  try {
    const payload = await requestJson(`${endpoint}/${id}`, { method: 'DELETE' });

    if (Array.isArray(payload)) {
      return payload.map(normalizeExpense);
    }

    if (payload?.data) {
      return payload.data.map(normalizeExpense);
    }

    const currentExpenses = readLocalExpenses();
    const nextExpenses = currentExpenses.filter((expense) => expense.id !== id);
    writeLocalExpenses(nextExpenses);
    return nextExpenses;
  } catch (error) {
    console.error('Unable to delete expense via REST endpoint', error);
    const currentExpenses = readLocalExpenses();
    const nextExpenses = currentExpenses.filter((expense) => expense.id !== id);
    writeLocalExpenses(nextExpenses);
    return nextExpenses;
  }
}

export async function uploadExpenses(expenses) {
  const endpoint = resolveEndpoint('upload');
  const normalizedExpenses = expenses.map(normalizeExpense);

  if (!endpoint) {
    const currentExpenses = readLocalExpenses();
    const nextExpenses = [...normalizedExpenses, ...currentExpenses];
    writeLocalExpenses(nextExpenses);
    return {
      expenses: nextExpenses,
      message: `${normalizedExpenses.length} expense(s) imported.`,
    };
  }

  try {
    const payload = await requestJson(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(normalizedExpenses.map(buildExpensePayload)),
    });

    if (Array.isArray(payload)) {
      const nextExpenses = payload.map(normalizeExpense);
      writeLocalExpenses(nextExpenses);
      return {
        expenses: nextExpenses,
        message: `${nextExpenses.length} expense(s) imported.`,
      };
    }

    if (payload?.data) {
      const nextExpenses = payload.data.map(normalizeExpense);
      writeLocalExpenses(nextExpenses);
      return {
        expenses: nextExpenses,
        message: `${nextExpenses.length} expense(s) imported.`,
      };
    }

    return {
      expenses: normalizedExpenses,
      message: `${normalizedExpenses.length} expense(s) imported.`,
    };
  } catch (error) {
    console.error('Unable to upload expenses via REST endpoint', error);
    const currentExpenses = readLocalExpenses();
    const nextExpenses = [...normalizedExpenses, ...currentExpenses];
    writeLocalExpenses(nextExpenses);
    return {
      expenses: nextExpenses,
      message: 'The selected file could not be parsed. Please try a CSV or Excel file.',
    };
  }
}
