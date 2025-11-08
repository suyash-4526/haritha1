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
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const [view, setView] = useState<'home' | 'sell'>('home');
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [isCartModalOpen, setCartModalOpen] = useState(false);
  const [isOrdersModalOpen, setOrdersModalOpen] = useState(false);

  const { user, isAnonymous, loading } = useAuth();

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

  if (loading) {
    return (
      <div className="w-full h-screen flex flex-col">
        <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
          <div className="container mx-auto flex h-16 items-center px-4">
            <Skeleton className="h-8 w-32" />
            <div className="ml-auto flex items-center space-x-4">
              <Skeleton className="h-10 w-10" />
              <Skeleton className="h-10 w-24" />
            </div>
          </div>
        </header>
        <main className="flex-grow container mx-auto px-4 py-8">
            <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-48 w-full" />
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
            </div>
        </main>
      </div>
    );
  }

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
