'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { getFirebaseInstances } from '@/lib/firebase';
import type { Product } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { ProductCard } from './ProductCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export function ProductListings() {
  const { appId } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'organic' | 'inorganic'>('all');

  useEffect(() => {
    if (!appId) return;

    const { db } = getFirebaseInstances();
    if (!db) return;

    setLoading(true);
    const productsCollectionPath = `/artifacts/${appId}/public/data/products`;
    const q = query(collection(db, productsCollectionPath));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const productsData: Product[] = [];
      querySnapshot.forEach((doc) => {
        productsData.push({ id: doc.id, ...doc.data() } as Product);
      });
      setProducts(productsData);
      setLoading(false);
    }, (error) => {
        console.error("Error fetching products:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [appId]);

  const filteredProducts = products.filter((product) => {
    if (filter === 'all') return true;
    return product.type === filter;
  });

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Welcome to Haritha Hub</h2>
        <p className="text-muted-foreground">India's Pesticide Marketplace</p>
      </div>

      <div className="flex justify-center space-x-2 mb-8">
        <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>All Products</Button>
        <Button variant={filter === 'organic' ? 'default' : 'outline'} onClick={() => setFilter('organic')}>Organic</Button>
        <Button variant={filter === 'inorganic' ? 'default' : 'outline'} onClick={() => setFilter('inorganic')}>Inorganic</Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[125px] w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
