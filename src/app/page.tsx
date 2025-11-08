'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { ProductListings } from '@/components/ProductListings';
import { SellProductView } from '@/components/SellProductView';
import { AuthModal } from '@/components/modals/AuthModal';
import { CartModal } from '@/components/modals/CartModal';
import { OrdersModal } from '@/components/modals/OrdersModal';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [view, setView] = useState<'home' | 'sell'>('home');
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [isCartModalOpen, setCartModalOpen] = useState(false);
  const [isOrdersModalOpen, setOrdersModalOpen] = useState(false);

  const { user, isAnonymous } = useAuth();

  const handleSetView = (newView: 'home' | 'sell') => {
    if (newView === 'sell' && (!user || isAnonymous)) {
      setAuthModalOpen(true);
    } else {
      setView(newView);
    }
  };

  const handleSetOrdersModalOpen = (open: boolean) => {
    if (open && (!user || isAnonymous)) {
      setAuthModalOpen(true);
    } else {
      setOrdersModalOpen(open);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        setView={handleSetView}
        setAuthModalOpen={setAuthModalOpen}
        setCartModalOpen={setCartModalOpen}
        setOrdersModalOpen={handleSetOrdersModalOpen}
      />
      <main className="flex-grow container mx-auto px-4 py-8">
        {view === 'home' ? (
          <ProductListings />
        ) : (
          <SellProductView onProductAdded={() => setView('home')} />
        )}
      </main>

      <AuthModal isOpen={isAuthModalOpen} onOpenChange={setAuthModalOpen} />
      <CartModal isOpen={isCartModalOpen} onOpenChange={setCartModalOpen} openAuthModal={() => setAuthModalOpen(true)} />
      <OrdersModal isOpen={isOrdersModalOpen} onOpenChange={setOrdersModalOpen} />
    </div>
  );
}
