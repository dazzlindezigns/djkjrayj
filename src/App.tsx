import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BookingDetail from './pages/BookingDetail';
import ClientForm from './pages/ClientForm';
import Sign from './pages/Sign';
import BookingLanding from './pages/BookingLanding';
import Survey from './pages/Survey';
import PackageAdmin from './pages/PackageAdmin';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Inbox from './pages/Inbox';
import Conversation from './pages/Conversation';
import type { Session } from '@supabase/supabase-js';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-bg">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<BookingLanding />} />
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <AuthGuard>
            <Outlet />
          </AuthGuard>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/booking/:id" element={<BookingDetail />} />
        <Route path="/dashboard/packages" element={<PackageAdmin />} />
        <Route path="/dashboard/inbox" element={<Inbox />} />
        <Route path="/dashboard/inbox/:phone" element={<Conversation />} />
      </Route>
      <Route path="/book/:token" element={<ClientForm />} />
      <Route path="/sign/:id" element={<Sign />} />
      <Route path="/survey/:bookingId" element={<Survey />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
    </Routes>
  );
}
