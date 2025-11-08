'use client';

import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { ShoppingCart, LogIn, LogOut } from 'lucide-react';
import { getFirebaseInstances } from '@/lib/firebase';
import { signOut } from 'firebase/auth';

interface HeaderProps {
  setView: (view: 'home' | 'sell') => void;
  setAuthModalOpen: (isOpen: boolean) => void;
  setCartModalOpen: (isOpen: boolean) => void;
  setOrdersModalOpen: (isOpen: boolean) => void;
}

export function Header({ setView, setAuthModalOpen, setCartModalOpen, setOrdersModalOpen }: HeaderProps) {
  const { user, isAnonymous } = useAuth();
  const { cartCount } = useCart();

  const handleLogout = async () => {
    const { auth } = getFirebaseInstances();
    if (auth) {
      await signOut(auth);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="container mx-auto flex h-16 items-center px-4">
        <h1
          className="text-2xl font-bold text-primary cursor-pointer"
          onClick={() => setView('home')}
        >
          Haritha Hub
        </h1>
        <nav className="ml-10 hidden md:flex items-center space-x-6 text-sm font-medium">
          <button onClick={() => setView('home')} className="transition-colors hover:text-primary">Home</button>
          {user && !isAnonymous && (
            <>
              <button onClick={() => setView('sell')} className="transition-colors hover:text-primary">Sell Product</button>
              <button onClick={() => setOrdersModalOpen(true)} className="transition-colors hover:text-primary">My Orders</button>
            </>
          )}
        </nav>
        <div className="ml-auto flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={() => setCartModalOpen(true)}>
            <ShoppingCart className="h-5 w-5" />
            <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{cartCount}</span>
            <span className="sr-only">Shopping Cart</span>
          </Button>
          {user && !isAnonymous ? (
            <Button onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
          ) : (
            <Button onClick={() => setAuthModalOpen(true)}>
              <LogIn className="mr-2 h-4 w-4" /> Login
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
