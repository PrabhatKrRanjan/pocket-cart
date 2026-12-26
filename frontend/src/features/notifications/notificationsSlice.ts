import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import { MAX_TOASTS } from '@/config/notifications';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  readonly id: string;
  readonly type: ToastType;
  readonly message: string;
}

interface NotificationsState {
  readonly items: readonly Toast[];
}

const initialState: NotificationsState = { items: [] };

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    notify: {
      reducer(state, action: PayloadAction<Toast>) {
        state.items = [action.payload, ...state.items].slice(0, MAX_TOASTS);
      },
      prepare(type: ToastType, message: string) {
        return { payload: { id: nanoid(), type, message } };
      },
    },
    dismiss(state, action: PayloadAction<string>) {
      state.items = state.items.filter((t) => t.id !== action.payload);
    },
  },
});

export const { notify, dismiss } = notificationsSlice.actions;
export default notificationsSlice.reducer;
