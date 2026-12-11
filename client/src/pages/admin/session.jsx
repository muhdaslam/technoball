// Signed-in organiser: token, display name, whether the default password is still in use.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as API from '../../lib/api';
import { useToast } from '../../components/ui/Toast';

const SessionContext = createContext(null);

export function AdminSessionProvider({ children }) {
  const toast = useToast();
  const [state, setState] = useState({ token: API.session.token, user: API.session.user, mustChange: false });

  const signOutLocal = useCallback(() => { API.session.clear(); setState((s) => ({ ...s, token: null })); }, []);

  useEffect(() => {
    API.setUnauthorizedHandler(() => { signOutLocal(); toast('Signed out — sign in again', true); });
    if (state.token) API.me().then((j) => setState((s) => ({ ...s, user: j.user, mustChange: j.mustChange }))).catch(() => {});
  }, []);

  const value = {
    ...state,
    signedIn: !!state.token,
    async signIn(user, password) {
      const j = await API.login(user, password);
      API.session.save(j.token, j.user);
      setState({ token: j.token, user: j.user, mustChange: j.mustChange });
      return j;
    },
    async signOut() { try { await API.logout(); } catch { /* already gone */ } signOutLocal(); },
    passwordChanged: () => setState((s) => ({ ...s, mustChange: false })),
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export const useAdminSession = () => useContext(SessionContext);
