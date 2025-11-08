'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { ProductListings } from '@/components/ProductListings';
import { CartModal } from '@/components/modals/CartModal';

export default function Home() {
  const [isCartModalOpen, setCartModalOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        setCartModalOpen={setCartModalOpen}
      />
      <main className="flex-grow container mx-auto px-4 py-8">
        <ProductListings />
      </main>
      <CartModal isOpen={isCartModalOpen} onOpenChange={setCartModalOpen} />
    </div>
  );
}
