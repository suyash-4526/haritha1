'use client';

import Image from 'next/image';
import type { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Leaf, FlaskConical, ShoppingCart, Package, XCircle } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

const fallbackImage = PlaceHolderImages.find(img => img.id === 'pesticide-fallback');

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, getProductById } = useCart();
  
  // Always get the latest product info from context to ensure quantity is up to date
  const liveProduct = getProductById(product.id) || product;

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(liveProduct.price);

  const isOutOfStock = liveProduct.quantity <= 0;

  return (
    <Card className={`flex flex-col h-full overflow-hidden transition-shadow hover:shadow-lg ${isOutOfStock ? 'bg-muted/50' : ''}`}>
      <CardHeader className="p-0">
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-t-lg">
          <Image
            src={liveProduct.imageUrl || fallbackImage?.imageUrl || ''}
            alt={liveProduct.name}
            fill
            className="object-cover"
            data-ai-hint={liveProduct.type === 'organic' ? 'pesticide organic' : 'pesticide inorganic'}
          />
          {isOutOfStock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <p className="text-white font-bold text-lg">Out of Stock</p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-6">
        <div className="flex justify-between items-start">
            <CardTitle className="text-lg mb-2">{liveProduct.name}</CardTitle>
            <Badge variant={liveProduct.type === 'organic' ? 'default' : 'secondary'} className={`capitalize ${liveProduct.type === 'inorganic' && 'bg-accent text-accent-foreground'}`}>
                {liveProduct.type === 'organic' ? <Leaf className="mr-1 h-3 w-3" /> : <FlaskConical className="mr-1 h-3 w-3" />}
                {liveProduct.type}
            </Badge>
        </div>
        <CardDescription className="text-xs">Sold by: Haritha Hub</CardDescription>
        <p className="text-xl font-bold text-primary my-2">{formattedPrice}</p>
        <div className={`flex items-center text-sm ${isOutOfStock ? 'text-destructive' : 'text-muted-foreground'} mb-2`}>
            {isOutOfStock ? <XCircle className="mr-2 h-4 w-4" /> : <Package className="mr-2 h-4 w-4" />}
            <span>{liveProduct.quantity > 0 ? `${liveProduct.quantity} in stock` : 'Out of stock'}</span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{liveProduct.description}</p>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Button className="w-full" onClick={() => addToCart(liveProduct)} disabled={isOutOfStock}>
          <ShoppingCart className="mr-2 h-4 w-4" /> {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
      </CardFooter>
    </Card>
  );
}
