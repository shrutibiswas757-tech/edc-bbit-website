import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';

const AdminPage = lazy(() => import('./pages/AdminPage'));
const AlumniPage = lazy(() => import('./pages/AlumniPage'));
const StartupPages = lazy(() => import('./startups/StartupPages'));

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScrollManager />
      <Suspense fallback={<div style={{ padding: '3rem', textAlign: 'center' }}>Loading…</div>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/entrepreneurship" element={<StartupPages />} />
          <Route path="/startups" element={<StartupPages />} />
          <Route path="/startups/directory" element={<StartupPages directory />} />
          <Route path="/startups/about" element={<StartupPages about />} />
          <Route path="/startups/:id" element={<StartupPages />} />
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin.html" element={<Navigate to="/admin" replace />} />
          <Route path="/alumni" element={<AlumniPage />} />
          <Route path="/alumni.html" element={<Navigate to="/alumni" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
