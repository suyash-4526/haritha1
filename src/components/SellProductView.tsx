'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { collection, addDoc } from 'firebase/firestore';
import { getFirebaseInstances } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const productSchema = z.object({
  name: z.string().min(3, 'Product name is required'),
  description: z.string().min(10, 'Description is required'),
  price: z.coerce.number().min(1, 'Price must be a positive number'),
  type: z.enum(['organic', 'inorganic'], { required_error: 'Please select a product type.' }),
  imageUrl: z.string().url('Please enter a valid image URL').optional().or(z.literal('')),
});

interface SellProductViewProps {
  onProductAdded: () => void;
}

export function SellProductView({ onProductAdded }: SellProductViewProps) {
  const { user, appId } = useAuth();
  const { toast } = useToast();
  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: '', description: '', price: 0, type: undefined, imageUrl: '' },
  });

  const onSubmit = async (values: z.infer<typeof productSchema>) => {
    if (!user || !appId) {
      toast({ title: 'Error', description: 'You must be logged in to sell products.', variant: 'destructive' });
      return;
    }

    const { db } = getFirebaseInstances();
    if (!db) {
        toast({ title: 'Error', description: 'Database connection not available.', variant: 'destructive' });
        return;
    }

    try {
      const productsCollectionPath = `/artifacts/${appId}/public/data/products`;
      await addDoc(collection(db, productsCollectionPath), {
        ...values,
        sellerId: user.uid,
        sellerEmail: user.email,
      });
      toast({ title: 'Success!', description: 'Your product has been listed for sale.' });
      form.reset();
      onProductAdded();
    } catch (error) {
      console.error('Error adding product:', error);
      toast({ title: 'Error', description: 'Could not list your product. Please try again.', variant: 'destructive' });
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Sell Your Product</CardTitle>
          <CardDescription>Fill out the form below to list a new pesticide on Haritha Hub.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Name</FormLabel>
                    <FormControl><Input placeholder="e.g., Neem Oil Concentrate" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl><Textarea placeholder="Describe your product..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (in ₹)</FormLabel>
                    <FormControl><Input type="number" placeholder="1500" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Product Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a type" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="organic">Organic</SelectItem>
                                <SelectItem value="inorganic">Inorganic</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
                />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL</FormLabel>
                    <FormControl><Input placeholder="https://example.com/image.jpg" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Listing...' : 'List Product'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
