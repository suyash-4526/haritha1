'use client';

import { useState, useEffect } from 'react';
import type { Product } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

interface EditProductModalProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    product: Product;
}

export function EditProductModal({ isOpen, onOpenChange, product }: EditProductModalProps) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [quantity, setQuantity] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [sellerEmail, setSellerEmail] = useState('');
    const { updateProduct } = useCart();
    const { toast } = useToast();

    useEffect(() => {
        if (product) {
            setName(product.name);
            setDescription(product.description);
            setPrice(String(product.price));
            setQuantity(String(product.quantity));
            setImageUrl(product.imageUrl);
            setSellerEmail(product.sellerEmail);
        }
    }, [product]);

    const handleSubmit = () => {
        if (!name || !description || !price || !quantity || !imageUrl || !sellerEmail) {
            toast({
                title: "Validation Error",
                description: "All fields are required.",
                variant: "destructive",
            });
            return;
        }

        const updatedProduct: Product = {
            ...product,
            name,
            description,
            price: parseInt(price, 10),
            quantity: parseInt(quantity, 10),
            imageUrl,
            sellerEmail,
        };
        
        updateProduct(updatedProduct);
        onOpenChange(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Product</DialogTitle>
                    <DialogDescription>Update the details for your product.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="edit-name">Product Name</Label>
                        <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit-description">Description</Label>
                        <Textarea id="edit-description" value={description} onChange={(e) => setDescription(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-price">Price (INR)</Label>
                            <Input id="edit-price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-quantity">Quantity</Label>
                            <Input id="edit-quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit-imageUrl">Image URL</Label>
                        <Input id="edit-imageUrl" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="edit-sellerEmail">Sold By (Email)</Label>
                        <Input id="edit-sellerEmail" type="email" value={sellerEmail} onChange={(e) => setSellerEmail(e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSubmit}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
