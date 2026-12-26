import type { RootState } from './store';

export const selectIsAuthenticated = (state: RootState): boolean => Boolean(state.auth.token);
export const selectCurrentUser = (state: RootState) => state.auth.user;

export const selectIsApiBusy = (state: RootState): boolean => {
  const queries = Object.values(state.api.queries);
  const mutations = Object.values(state.api.mutations);
  return (
    queries.some((entry) => entry?.status === 'pending') ||
    mutations.some((entry) => entry?.status === 'pending')
  );
};
