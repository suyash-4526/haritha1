'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export function SellProductForm() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [type, setType] = useState<'organic' | 'inorganic'>('organic');
  const { addProduct } = useCart();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description || !price || !quantity || !imageUrl) {
        toast({
            title: "Missing Fields",
            description: "Please fill out all required fields.",
            variant: "destructive",
        });
        return;
    }
    setIsLoading(true);

    try {
        await addProduct({
          name,
          description,
          price: parseInt(price, 10),
          quantity: parseInt(quantity, 10),
          imageUrl,
          type,
        });

        router.push('/');
    } catch (error) {
        console.error("Failed to add product", error);
        toast({
            title: "Error",
            description: "Failed to list the product. Please try again.",
            variant: "destructive"
        })
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
            <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Product Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Neem Oil Concentrate" required disabled={isLoading} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe your product..." required disabled={isLoading} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price (INR)</Label>
              <Input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g., 1200" required disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input id="quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="e.g., 100" required disabled={isLoading} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input id="imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://example.com/image.png" required disabled={isLoading} />
          </div>
          <div className="space-y-2">
            <Label>Product Type</Label>
            <RadioGroup defaultValue="organic" value={type} onValueChange={(value: 'organic' | 'inorganic') => setType(value)} disabled={isLoading}>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="organic" id="organic" />
                    <Label htmlFor="organic">Organic</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="inorganic" id="inorganic" />
                    <Label htmlFor="inorganic">Inorganic</Label>
                </div>
            </RadioGroup>
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Listing...' : 'List Product'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
