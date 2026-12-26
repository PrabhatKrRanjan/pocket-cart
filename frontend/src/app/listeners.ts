import {
  createListenerMiddleware,
  isAnyOf,
  isFulfilled,
  isRejectedWithValue,
  type UnknownAction,
} from '@reduxjs/toolkit';
import { detectDefaultCountry } from '@/config/currencies';
import { SILENT_ERROR_ENDPOINTS, SUCCESS_MESSAGES } from '@/config/notifications';
import { logout, setSession, setUser } from '@/features/auth/authSlice';
import { saveSession } from '@/features/auth/authStorage';
import { notify } from '@/features/notifications/notificationsSlice';
import { savePreferences, setLocaleByCountry } from '@/features/preferences/preferencesSlice';
import { api } from '@/services/api';
import { getErrorMessage } from '@/utils/error';
import type { RootState } from './store';

export const appListener = createListenerMiddleware();

function endpointNameOf(action: UnknownAction): string | undefined {
  const arg = (action.meta as { arg?: { endpointName?: unknown } } | undefined)?.arg;
  return typeof arg?.endpointName === 'string' ? arg.endpointName : undefined;
}

const isApiAction = (action: UnknownAction): boolean => action.type.startsWith(`${api.reducerPath}/`);

appListener.startListening({
  predicate: (action) => isApiAction(action) && isRejectedWithValue(action),
  effect: (action, { dispatch }) => {
    const endpoint = endpointNameOf(action);
    if (endpoint && SILENT_ERROR_ENDPOINTS.has(endpoint)) return;
    dispatch(notify('error', getErrorMessage(action.payload)));
  },
});

appListener.startListening({
  predicate: (action) =>
    isApiAction(action) && isFulfilled(action) && action.type.includes('/executeMutation/'),
  effect: (action, { dispatch }) => {
    const endpoint = endpointNameOf(action);
    const message = endpoint ? SUCCESS_MESSAGES[endpoint] : undefined;
    if (message) dispatch(notify('success', message));
  },
});

appListener.startListening({
  matcher: isAnyOf(setSession, setUser, logout),
  effect: (_action, { getState, dispatch }) => {
    const state = getState() as RootState;
    saveSession(state.auth);
    if (state.auth.user?.country) {
      dispatch(setLocaleByCountry(state.auth.user.country));
    } else if (!state.auth.user) {
      dispatch(setLocaleByCountry(detectDefaultCountry()));
    }
  },
});

appListener.startListening({
  actionCreator: setLocaleByCountry,
  effect: (_action, { getState }) => {
    savePreferences((getState() as RootState).preferences);
  },
});
