'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import type { UserProfile } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { Header } from '@/components/Header';
import { CartModal } from '@/components/modals/CartModal';
import { Skeleton } from '@/components/ui/skeleton';
import { ProfileForm } from '@/components/ProfileForm';
import { ProfileDisplay } from '@/components/ProfileDisplay';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OrderHistory } from '@/components/OrderHistory';
import { SellHistory } from '@/components/SellHistory';

export default function ProfilePage() {
    const [isCartModalOpen, setCartModalOpen] = useState(false);
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();

    const userProfileRef = useMemoFirebase(() => {
        if (!user || user.isAnonymous) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

    useEffect(() => {
        if (!isUserLoading && (!user || user.isAnonymous)) {
            router.push('/login');
        }
    }, [user, isUserLoading, router]);

    const handleSaveProfile = (profileData: Omit<UserProfile, 'id'>) => {
        if (userProfileRef) {
            // Using merge: false to create a new document or overwrite existing
            setDocumentNonBlocking(userProfileRef, profileData, { merge: false });
        }
    };

    const isLoading = isUserLoading || isProfileLoading;

    if (isLoading || !user) {
        return (
            <div className="flex min-h-screen flex-col">
                <Header setCartModalOpen={setCartModalOpen} />
                <main className="flex-grow container mx-auto px-4 py-8">
                    <div className="max-w-4xl mx-auto space-y-8">
                        <Skeleton className="h-10 w-1/2" />
                        <Skeleton className="h-96 w-full" />
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen flex-col">
            <Header setCartModalOpen={setCartModalOpen} />
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold tracking-tight">User Dashboard</h2>
                        <p className="text-muted-foreground">
                            Manage your profile and view your history.
                        </p>
                    </div>

                    {userProfile ? (
                        <Tabs defaultValue="profile" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="profile">Profile</TabsTrigger>
                                <TabsTrigger value="orders">Order History</TabsTrigger>
                                <TabsTrigger value="listings">Your Listings</TabsTrigger>
                            </TabsList>
                            <TabsContent value="profile" className="mt-6">
                                <ProfileDisplay profile={userProfile} />
                            </TabsContent>
                            <TabsContent value="orders" className="mt-6">
                                <OrderHistory userId={user.uid} />
                            </TabsContent>
                            <TabsContent value="listings" className="mt-6">
                                <SellHistory userId={user.uid} />
                            </TabsContent>
                        </Tabs>
                    ) : (
                        <ProfileForm onSave={handleSaveProfile} />
                    )}

                </div>
            </main>
            <CartModal isOpen={isCartModalOpen} onOpenChange={setCartModalOpen} />
        </div>
    );
}
