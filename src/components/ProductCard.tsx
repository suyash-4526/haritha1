'use client';

import Image from 'next/image';
import type { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Leaf, FlaskConical, ShoppingCart, Package } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

const fallbackImage = PlaceHolderImages.find(img => img.id === 'pesticide-fallback');

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(product.price);

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-shadow hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-t-lg">
          <Image
            src={product.imageUrl || fallbackImage?.imageUrl || ''}
            alt={product.name}
            fill
            className="object-cover"
            data-ai-hint={product.type === 'organic' ? 'pesticide organic' : 'pesticide inorganic'}
          />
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
        <CardDescription className="text-xs">Sold by: Haritha Hub</CardDescription>
        <p className="text-xl font-bold text-primary my-2">{formattedPrice}</p>
        <div className="flex items-center text-sm text-muted-foreground mb-2">
            <Package className="mr-2 h-4 w-4" />
            <span>{product.quantity} in stock</span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
      </CardContent>
      <CardFooter className="p-6 pt-0">
        <Button className="w-full" onClick={() => addToCart(product)}>
          <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
        </Button>
      </CardFooter>
    </Card>
  );
}
