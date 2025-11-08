'use client';

import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { ProductCard } from './ProductCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from './ui/skeleton';

export function ProductListings() {
  const { products, isLoadingProducts } = useCart();
  const [filter, setFilter] = useState<'all' | 'organic' | 'inorganic'>('all');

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

      {isLoadingProducts ? (
         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-4">
                    <Skeleton className="h-[200px] w-full" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-10 w-full" />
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
