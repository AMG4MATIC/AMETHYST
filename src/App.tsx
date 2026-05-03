import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { useStore } from './store/useStore';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import CryptoPortfolio from './components/CryptoPortfolio';
import Categories from './components/Categories';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { fetchCategories, fetchTransactions, fetchCryptoAssets, ensureDefaultCategories } = useStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user) {
      const userId = session.user.id;
      (async () => {
        await ensureDefaultCategories(userId);
        await Promise.all([
          fetchCategories(userId),
          fetchTransactions(userId),
          fetchCryptoAssets(userId),
        ]);
      })();
    }
  }, [session?.user?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-gray-700 border-t-[#DC2626] rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) return <Auth />;

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/crypto" element={<CryptoPortfolio />} />
          <Route path="/categories" element={<Categories />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
