export const initialFormData = {
  id: '',
  date: '',
  month: '',
  category: '',
  description: '',
  paymentMode: '',
  paid: '',
};

export const initialState = {
  expenses: [],
  view: 'list',
  editingId: null,
  formData: initialFormData,
  uploadMessage: '',
};

export function expenseReducer(state, action) {
  switch (action.type) {
    case 'OPEN_NEW_FORM':
      return {
        ...state,
        editingId: null,
        formData: initialFormData,
        view: 'form',
        uploadMessage: '',
      };
    case 'START_EDIT':
      return {
        ...state,
        editingId: action.payload.id,
        formData: { ...action.payload, paid: action.payload.paid.toString() },
        view: 'form',
        uploadMessage: '',
      };
    case 'UPDATE_FORM_FIELD':
      return {
        ...state,
        formData: {
          ...state.formData,
          [action.payload.name]: action.payload.value,
        },
      };
    case 'CANCEL_FORM':
      return {
        ...state,
        editingId: null,
        formData: initialFormData,
        view: 'list',
        uploadMessage: '',
      };
    case 'SUBMIT_FORM': {
      const nextExpense = {
        ...state.formData,
        month:
          state.formData.month.trim() ||
          new Date(state.formData.date).toLocaleString('en-US', { month: 'long' }),
        paid: Number(state.formData.paid) || 0,
      };

      if (state.editingId) {
        return {
          ...state,
          expenses: state.expenses.map((expense) =>
            expense.id === state.editingId ? { ...expense, ...nextExpense } : expense
          ),
          editingId: null,
          formData: initialFormData,
          view: 'list',
          uploadMessage: '',
        };
      }

      return {
        ...state,
        expenses: [{ ...nextExpense, id: `EXP-${Date.now()}` }, ...state.expenses],
        editingId: null,
        formData: initialFormData,
        view: 'list',
        uploadMessage: '',
      };
    }
    case 'LOAD_EXPENSES':
      return {
        ...state,
        expenses: action.payload,
        uploadMessage: '',
      };
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter((expense) => expense.id !== action.payload),
      };
    case 'IMPORT_EXPENSES': {
      return {
        ...state,
        expenses: [...action.payload.expenses, ...state.expenses],
        uploadMessage: action.payload.message,
      };
    }
    case 'SET_UPLOAD_MESSAGE':
      return {
        ...state,
        uploadMessage: action.payload,
      };
    default:
      return state;
  }
}
