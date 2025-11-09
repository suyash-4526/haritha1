
'use client';

import { useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from './ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Image from 'next/image';
import { Badge } from './ui/badge';
import { Leaf, FlaskConical, Pencil } from 'lucide-react';
import { Button } from './ui/button';
import { EditProductModal } from './modals/EditProductModal';

interface SellHistoryProps {
    userId: string;
}

export function SellHistory({ userId }: SellHistoryProps) {
    const [listings, setListings] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    useEffect(() => {
        if (userId) {
            setIsLoading(true);
            const allProducts: Product[] = JSON.parse(localStorage.getItem('products') || '[]');
            const userListings = allProducts.filter(product => product.sellerId === userId);
            
            setTimeout(() => {
                setListings(userListings);
                setIsLoading(false);
            }, 500);
        } else {
            setIsLoading(false);
        }
    }, [userId]);

    // This effect listens for changes in local storage from other tabs/windows
    useEffect(() => {
        const handleStorageChange = () => {
            const allProducts: Product[] = JSON.parse(localStorage.getItem('products') || '[]');
            const userListings = allProducts.filter(product => product.sellerId === userId);
            setListings(userListings);
        };
        
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [userId])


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
        <>
            <Card>
                <CardHeader>
                    <CardTitle>Your Listings</CardTitle>
                    <CardDescription>A record of all the products you have listed for sale.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[80px] hidden sm:table-cell">Image</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Qty</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {listings.map(product => (
                                <TableRow key={product.id}>
                                    <TableCell className="hidden sm:table-cell">
                                        <div className="relative h-12 w-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
                                            <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        <p>{product.name}</p>
                                        <Badge variant={product.type === 'organic' ? 'default' : 'secondary'} className={`capitalize mt-1 sm:hidden ${product.type === 'inorganic' && 'bg-accent text-accent-foreground'}`}>
                                            {product.type === 'organic' ? <Leaf className="mr-1 h-3 w-3" /> : <FlaskConical className="mr-1 h-3 w-3" />}
                                            {product.type}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(product.price)}</TableCell>
                                    <TableCell>{product.quantity}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => setEditingProduct(product)}>
                                            <Pencil className="h-4 w-4" />
                                            <span className="sr-only">Edit Product</span>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            {editingProduct && (
                <EditProductModal
                    product={editingProduct}
                    isOpen={!!editingProduct}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) setEditingProduct(null);
                    }}
                />
            )}
        </>
    );
}
