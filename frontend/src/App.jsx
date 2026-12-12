import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './auth/AuthContext.jsx';
import { SessionTimeoutDialog } from './auth/SessionTimeoutDialog.jsx';
import { AppRoutes } from './routes.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
          <SessionTimeoutDialog />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
