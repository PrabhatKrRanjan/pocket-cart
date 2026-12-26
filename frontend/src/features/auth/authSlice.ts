import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { loadSession, type AuthState, type User } from './authStorage';

const initialState: AuthState =
  typeof window !== 'undefined' ? loadSession() : { token: null, user: null };

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setSession(state, action: PayloadAction<{ token: string; user: User }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    logout(state) {
      state.token = null;
      state.user = null;
    },
  },
});

export const { setSession, setUser, logout } = authSlice.actions;
export default authSlice.reducer;
