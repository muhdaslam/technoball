import { useEffect } from 'react';
import { useLive } from '../../store/live';
import { useHashRoute, navigate } from '../../hooks/useHashRoute';
import { ConnectionBanner, Empty } from '../../components/ui';
import { ToastProvider } from '../../components/ui/Toast';
import { AdminSessionProvider, useAdminSession } from './session';
import { LoginScreen } from './screens/LoginScreen';
import { CourtsScreen } from './screens/CourtsScreen';
import { MatchControlScreen } from './screens/MatchControlScreen';
import { EditResultScreen } from './screens/EditResultScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import '../../styles/admin.css';

function AdminRoutes() {
  const { signedIn } = useAdminSession();
  const route = useHashRoute('courts');
  const { data, byId, connected } = useLive();

  useEffect(() => {
    if (!signedIn && route.name !== 'login') navigate('#/login');
    if (signedIn && route.name === 'login') navigate('#/courts');
  }, [signedIn, route.name]);

  if (!signedIn) return <LoginScreen />;
  if (!data) return <div className="adm-body"><Empty>Connecting…</Empty></div>;

  const match = route.id && byId[route.id];
  let screen;
  if (route.name === 'match' && match) screen = <MatchControlScreen match={match} data={data} />;
  else if (route.name === 'edit' && match) screen = <EditResultScreen key={match.id} match={match} data={data} />;
  else if (route.name === 'settings') screen = <SettingsScreen data={data} />;
  else screen = <CourtsScreen data={data} />;

  return <>{screen}<ConnectionBanner connected={connected} /></>;
}

export default function AdminPage() {
  return (
    <ToastProvider>
      <AdminSessionProvider>
        <div className="adm"><AdminRoutes /></div>
      </AdminSessionProvider>
    </ToastProvider>
  );
}
