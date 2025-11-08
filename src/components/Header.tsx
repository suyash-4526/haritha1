'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';

interface HeaderProps {
  setCartModalOpen: (isOpen: boolean) => void;
}

export function Header({ setCartModalOpen }: HeaderProps) {
  const { cartCount } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
      <div className="container mx-auto flex h-16 items-center px-4">
        <Link href="/">
          <h1
            className="text-2xl font-bold text-primary cursor-pointer"
          >
            Haritha Hub
          </h1>
        </Link>
        <nav className="ml-10 hidden md:flex items-center space-x-6 text-sm font-medium">
          <Link href="/" className="transition-colors hover:text-primary">Home</Link>
          <Link href="/sell" className="transition-colors hover:text-primary">Sell Product</Link>
        </nav>
        <div className="ml-auto flex items-center space-x-4">
          <Button variant="ghost" size="icon" onClick={() => setCartModalOpen(true)}>
            <ShoppingCart className="h-5 w-5" />
            <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{cartCount}</span>
            <span className="sr-only">Shopping Cart</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
