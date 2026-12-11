import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';

// Three independent apps; each is code-split so phones only download the public board.
const PublicPage = lazy(() => import('./pages/public/PublicPage'));
const TvPage = lazy(() => import('./pages/tv/TvPage'));
const AdminPage = lazy(() => import('./pages/admin/AdminPage'));

function pageFor(path) {
  if (path.startsWith('/tv')) { document.title = 'TRACE Technoball 7.0 · Live board'; return TvPage; }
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
