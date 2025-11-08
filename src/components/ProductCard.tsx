'use client';

import Image from 'next/image';
import type { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Leaf, FlaskConical, ShoppingCart, Package, XCircle } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

interface ProductCardProps {
  product: Product;
}

const fallbackImage = PlaceHolderImages.find(img => img.id === 'pesticide-fallback');

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, cart, isClient } = useCart();

  const itemInCart = cart.find(item => item.id === product.id);
  const remainingQuantity = product.quantity - (itemInCart?.cartQuantity || 0);
  const isOutOfStock = remainingQuantity <= 0;

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(product.price);

  return (
    <Card className={`flex flex-col h-full overflow-hidden transition-shadow hover:shadow-lg ${isOutOfStock ? 'bg-muted/50' : ''}`}>
      <CardHeader className="p-0">
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-t-lg">
          <Image
            src={product.imageUrl || fallbackImage?.imageUrl || ''}
            alt={product.name}
            fill
            className="object-cover"
            data-ai-hint={product.type === 'organic' ? 'pesticide organic' : 'pesticide inorganic'}
          />
          {isClient && isOutOfStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <p className="text-white font-bold text-lg">Out of Stock</p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-6">
        <div className="flex justify-between items-start">
            <CardTitle className="text-lg mb-2">{product.name}</CardTitle>
            <Badge variant={product.type === 'organic' ? 'default' : 'secondary'} className={`capitalize ${product.type === 'inorganic' && 'bg-accent text-accent-foreground'}`}>
                {product.type === 'organic' ? <Leaf className="mr-1 h-3 w-3" /> : <FlaskConical className="mr-1 h-3 w-3" />}
                {product.type}
            </Badge>
        </div>
        <CardDescription className="text-xs">Sold by: {product.sellerEmail || 'Haritha Hub'}</CardDescription>
        <p className="text-xl font-bold text-primary my-2">{formattedPrice}</p>
        <div className={`flex items-center text-sm ${isOutOfStock && isClient ? 'text-destructive' : 'text-muted-foreground'} mb-2`}>
            {isClient ? (
              <>
                {isOutOfStock ? <XCircle className="mr-2 h-4 w-4" /> : <Package className="mr-2 h-4 w-4" />}
                <span>{remainingQuantity > 0 ? `${remainingQuantity} in stock` : 'Out of stock'}</span>
              </>
            ) : (
                <Skeleton className="h-4 w-20" />
            )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Button className="w-full" onClick={() => addToCart(product)} disabled={isClient && isOutOfStock}>
          <ShoppingCart className="mr-2 h-4 w-4" /> {isClient && isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
      </CardFooter>
    </Card>
  );
}
