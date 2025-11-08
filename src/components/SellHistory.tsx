
'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { Badge } from './ui/badge';
import { Leaf, FlaskConical } from 'lucide-react';

interface SellHistoryProps {
    userId: string;
}

export function SellHistory({ userId }: SellHistoryProps) {
    const firestore = useFirestore();

    const listingsQuery = useMemoFirebase(() => {
        if (!userId) return null;
        const productsRef = collection(firestore, 'products');
        return query(productsRef, where('sellerId', '==', userId), orderBy('name'));
    }, [firestore, userId]);

    const { data: listings, isLoading } = useCollection<Product>(listingsQuery);

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                </CardContent>
            </Card>
        );
    }
    
    if (!listings || listings.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Your Listings</CardTitle>
                    <CardDescription>A record of all the products you have listed for sale.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">You haven't listed any products yet.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Your Listings</CardTitle>
                <CardDescription>A record of all the products you have listed for sale.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px]">Image</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead className="text-right">Quantity Left</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {listings.map(product => (
                            <TableRow key={product.id}>
                                <TableCell>
                                    <div className="relative h-12 w-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
                                        <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
                                    </div>
                                </TableCell>
                                <TableCell className="font-medium">{product.name}</TableCell>
                                <TableCell>
                                     <Badge variant={product.type === 'organic' ? 'default' : 'secondary'} className={`capitalize ${product.type === 'inorganic' && 'bg-accent text-accent-foreground'}`}>
                                        {product.type === 'organic' ? <Leaf className="mr-1 h-3 w-3" /> : <FlaskConical className="mr-1 h-3 w-3" />}
                                        {product.type}
                                    </Badge>
                                </TableCell>
                                <TableCell>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(product.price)}</TableCell>
                                <TableCell className="text-right">{product.quantity}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
