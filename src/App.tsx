import { lazy, Suspense } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';
import { Toaster } from 'sonner';

import { OfflineIndicator } from './components/common/OfflineIndicator';
import { useThemeStore } from './store/useThemeStore';

const Dashboard = lazy(() =>
  import('./pages/Dashboard').then((module) => ({
    default: module.Dashboard,
  })),
);

const Workspace = lazy(() =>
  import('./pages/Workspace').then((module) => ({
    default: module.Workspace,
  })),
);

const Monitoring = lazy(() =>
  import('./pages/Monitoring').then((module) => ({
    default: module.Monitoring,
  })),
);

/* -------------------------------------------------------------------------- */
/* Route Loading                                                              */
/* -------------------------------------------------------------------------- */

function RouteLoadingFallback() {
  return (
    <div
      className="flex min-h-screen items-center justify-center text-xs font-medium"
      style={{
        backgroundColor: 'var(--app-bg)',
        color: 'var(--text-secondary)',
      }}
    >
      Loading Cloud IDE...
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Application Content                                                        */
/* -------------------------------------------------------------------------- */

function AppContent() {
  const theme = useThemeStore((state) => state.theme);

  return (
    <>
      <main
        className="min-h-screen antialiased transition-colors duration-200"
        style={{
          backgroundColor: 'var(--app-bg)',
          color: 'var(--text-primary)',
        }}
      >
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
            <Route path="/" element={<Dashboard />} />

            <Route
              path="/workspace/:id"
              element={<Workspace />}
            />

            <Route
              path="/monitoring"
              element={<Monitoring />}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </Suspense>
      </main>

      <OfflineIndicator />

      {/* ------------------------------------------------------------------ */}
      {/* Toast Notifications                                                */}
      {/* ------------------------------------------------------------------ */}

      <Toaster
        position="bottom-right"
        theme={theme}
        richColors
        closeButton
        expand={false}
        gap={8}
        offset={20}
        toastOptions={{
          duration: 3500,
          className: [
            'rounded-lg',
            'border',
            'shadow-lg',
            'text-[13px]',
            'font-medium',
            'backdrop-blur-xl',
            'bg-[var(--surface)]',
            'border-[var(--border)]',
            'text-[var(--text-primary)]',
          ].join(' '),
        }}
      />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Root Application                                                           */
/* -------------------------------------------------------------------------- */

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}