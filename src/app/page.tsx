'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { ProductListings } from '@/components/ProductListings';
import { CartModal } from '@/components/modals/CartModal';
import { CheckoutModal } from '@/components/modals/CheckoutModal';
import { OrderConfirmationModal } from '@/components/modals/OrderConfirmationModal';
import type { OrderDetails } from '@/lib/types';

export default function Home() {
  const [isCartModalOpen, setCartModalOpen] = useState(false);
  const [isCheckoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [isConfirmationModalOpen, setConfirmationModalOpen] = useState(false);
  const [currentOrderDetails, setCurrentOrderDetails] = useState<OrderDetails | null>(null);

  const handleOpenCheckout = () => {
    setCartModalOpen(false);
    setCheckoutModalOpen(true);
  }

  const handlePlaceOrder = (details: OrderDetails) => {
    setCurrentOrderDetails(details);
    setCheckoutModalOpen(false);
    setConfirmationModalOpen(true);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        setCartModalOpen={setCartModalOpen}
      />
      <main className="flex-grow container mx-auto px-4 py-8">
        <ProductListings />
      </main>
      <CartModal isOpen={isCartModalOpen} onOpenChange={setCartModalOpen} onCheckout={handleOpenCheckout} />
      <CheckoutModal isOpen={isCheckoutModalOpen} onOpenChange={setCheckoutModalOpen} onConfirmCheckout={handlePlaceOrder}/>
      {currentOrderDetails && (
        <OrderConfirmationModal isOpen={isConfirmationModalOpen} onOpenChange={setConfirmationModalOpen} orderDetails={currentOrderDetails} />
      )}
    </div>
  );
}
