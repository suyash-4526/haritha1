'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { CartModal } from '@/components/modals/CartModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';

export default function AboutPage() {
    const [isCartModalOpen, setCartModalOpen] = useState(false);

    return (
        <div className="flex min-h-screen flex-col">
            <Header setCartModalOpen={setCartModalOpen} />
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <Card>
                        <CardHeader className="text-center">
                            <CardTitle className="text-3xl font-bold tracking-tight">About Haritha Hub</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center space-y-6">
                            <div className="relative w-full h-64 rounded-lg overflow-hidden">
                                <Image
                                    src="https://picsum.photos/seed/agriculture/1200/400"
                                    alt="Lush green farm"
                                    layout="fill"
                                    objectFit="cover"
                                    data-ai-hint="agriculture farm"
                                />
                            </div>
                            <p className="text-lg text-muted-foreground">
                                Welcome to Haritha Hub, your trusted partner in sustainable agriculture.
                            </p>
                            <p>
                                Our mission is to empower the farming community by providing easy access to high-quality, effective, and environmentally conscious pesticides and agricultural products. We believe that a healthy harvest begins with a healthy planet, and we are dedicated to offering solutions that nourish both.
                            </p>
                            <p>
                                At Haritha Hub, we connect farmers with a curated selection of both organic and inorganic products, ensuring you have the right tools to protect your crops and enhance your yield. Beyond being a marketplace, we aim to be a center for knowledge and awareness, helping farmers adopt practices that are both productive and sustainable for the long term.
                            </p>
                            <p className="font-semibold text-primary">
                                Join us in cultivating a greener, healthier future for Indian agriculture.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </main>
            <CartModal isOpen={isCartModalOpen} onOpenChange={setCartModalOpen} />
        </div>
    );
}