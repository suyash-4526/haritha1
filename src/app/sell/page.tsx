'use client';

import { Header } from '@/components/Header';
import { SellProductForm } from '@/components/SellProductForm';
import { useState } from 'react';
import { CartModal } from '@/components/modals/CartModal';

export default function SellPage() {
    const [isCartModalOpen, setCartModalOpen] = useState(false);

    return (
        <div className="flex min-h-screen flex-col">
            <Header
                setCartModalOpen={setCartModalOpen}
            />
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="max-w-2xl mx-auto">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold tracking-tight">List a New Product</h2>
                        <p className="text-muted-foreground">Fill out the details below to add your product to the marketplace.</p>
                    </div>
                    <SellProductForm />
                </div>
            </main>
            <CartModal isOpen={isCartModalOpen} onOpenChange={setCartModalOpen} />
        </div>
    )
}
