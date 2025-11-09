'use client';

import { useState } from 'react';
import { Header } from '@/components/Header';
import { CartModal } from '@/components/modals/CartModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';
import { Mail, Phone } from 'lucide-react';

export default function AboutPage() {
    const [isCartModalOpen, setCartModalOpen] = useState(false);

    const teamMembers = [
        { name: 'Vedant Dhiraj Karande', email: 'vedantkarande2314@gmail.com', phone: '+919325798357' },
        { name: 'Manish Anil Nair', email: 'nairmanish108@gmail.com', phone: '+919284068510' },
        { name: 'Daivik Bhaskar Pawar', email: 'daivikbhaskarpawara@gmail.com', phone: '+919156304681' },
    ];

    const teamGuide = { name: 'Prof. Shital Gajbhiye', phone: '+918097575544' };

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
                             <Separator className="my-6" />
                            <div className="text-center">
                                <h2 className="text-2xl font-bold tracking-tight text-primary">HARITA</h2>
                                <p className="text-muted-foreground text-lg">Helping Agriculture Reach Innovative Technology Access</p>
                            </div>
                            <Separator className="my-6" />
                             <div className="text-center">
                                <h2 className="text-2xl font-bold tracking-tight mb-4">Our Team</h2>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                                    {teamMembers.map(member => (
                                        <Card key={member.name}>
                                            <CardHeader>
                                                <CardTitle className="text-lg">{member.name}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="flex items-center gap-4 text-sm">
                                                <a href={`mailto:${member.email}`} className="text-muted-foreground hover:text-primary transition-colors">
                                                    <Mail className="h-5 w-5" />
                                                    <span className="sr-only">Email</span>
                                                </a>
                                                <a href={`tel:${member.phone}`} className="text-muted-foreground hover:text-primary transition-colors">
                                                    <Phone className="h-5 w-5" />
                                                     <span className="sr-only">Phone</span>
                                                </a>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                            <Separator className="my-6" />
                             <div className="text-center">
                                <h2 className="text-2xl font-bold tracking-tight mb-4">Team Guide</h2>
                                 <div className="flex justify-center text-left">
                                    <Card className="w-full max-w-sm">
                                        <CardHeader>
                                            <CardTitle className="text-lg">{teamGuide.name}</CardTitle>
                                        </CardHeader>
                                        <CardContent className="flex items-center gap-4 text-sm">
                                             <a href={`tel:${teamGuide.phone}`} className="text-muted-foreground hover:text-primary transition-colors">
                                                <Phone className="h-5 w-5" />
                                                <span className="sr-only">Phone</span>
                                            </a>
                                        </CardContent>
                                    </Card>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
            <CartModal isOpen={isCartModalOpen} onOpenChange={setCartModalOpen} />
        </div>
    );
}
