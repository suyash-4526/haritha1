'use client';

import { Header } from '@/components/Header';
import { SellProductForm } from '@/components/SellProductForm';
import { useState, useEffect } from 'react';
import { CartModal } from '@/components/modals/CartModal';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function SellPage() {
    const [isCartModalOpen, setCartModalOpen] = useState(false);
    const { user, isUserLoading } = useUser();
    const router = useRouter();

    useEffect(() => {
        // If loading is finished and there's no user, or the user is anonymous, redirect
        if (!isUserLoading && (!user || user.isAnonymous)) {
            router.push('/login');
        }
    }, [user, isUserLoading, router]);

    // While checking auth state, show a loading skeleton
    if (isUserLoading || !user || user.isAnonymous) {
        return (
            <div className="flex min-h-screen flex-col">
                 <Header
                    setCartModalOpen={setCartModalOpen}
                />
                <main className="flex-grow container mx-auto px-4 py-8">
                    <div className="max-w-2xl mx-auto space-y-8">
                        <div className="space-y-2 text-center">
                            <Skeleton className="h-10 w-3/4 mx-auto" />
                            <Skeleton className="h-4 w-1/2 mx-auto" />
                        </div>
                        <Skeleton className="h-96 w-full" />
                    </div>
                </main>
                <CartModal isOpen={isCartModalOpen} onOpenChange={setCartModalOpen} />
            </div>
        )
    }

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
