import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';

// Independent apps; each is code-split so phones only download the public board.
const PublicPage = lazy(() => import('./pages/public/PublicPage'));
const TvPage = lazy(() => import('./pages/tv/TvPage'));
const LivePage = lazy(() => import('./pages/live/LivePage'));
const AdminPage = lazy(() => import('./pages/admin/AdminPage'));

function pageFor(path) {
  // The TV board used to live at /tv; keep old links and bookmarks working.
  if (path === '/tv' || path.startsWith('/tv/')) { history.replaceState(null, '', '/dashboard' + location.search); path = '/dashboard'; }
  if (path.startsWith('/dashboard')) { document.title = 'TRACE Technoball 7.0 · Live board'; return TvPage; }
  if (path.startsWith('/live')) { document.title = 'TRACE Technoball 7.0 · Live scores'; return LivePage; }
  if (path.startsWith('/admin')) { document.title = 'Technoball 7.0 · Match control'; return AdminPage; }
  return PublicPage;
}

const Page = pageFor(location.pathname);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <div className="bgfx" aria-hidden="true" />
    <Suspense fallback={null}><Page /></Suspense>
  </StrictMode>,
);
