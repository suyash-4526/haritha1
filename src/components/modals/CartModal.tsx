'use client';

import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2 } from 'lucide-react';

interface CartModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function CartModal({ isOpen, onOpenChange }: CartModalProps) {
  const { cart, addToCart, decreaseCartQuantity, removeFromCart, clearCart, cartCount, totalPrice, getProductById } = useCart();
  const { toast } = useToast();

  const handleCheckout = async () => {
    toast({
        title: "Success!",
        description: "Your order has been placed."
    });
    // In a real app, the cart would be permanently cleared on the backend.
    // Here we will just empty it.
    setCart([]);
    onOpenChange(false);
  };
  
  // A function to set cart to empty for the checkout simulation
  const setCart = (cart: any) => {
    if(cart.length === 0) {
        clearCart();
    }
  }

  const formattedTotalPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(totalPrice);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Your Cart ({cartCount})</DialogTitle>
          <DialogDescription>Review the items in your cart before checkout.</DialogDescription>
        </DialogHeader>
        <div className="my-4">
          <ScrollArea className="h-72">
            {cart.length > 0 ? (
              <div className="space-y-4 pr-6">
                {cart.map((item) => {
                    const productInStock = getProductById(item.id);
                    const canAddMore = productInStock && productInStock.quantity > 0;
                    return (
                        <div key={item.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                            <div className="relative h-16 w-16 rounded-md overflow-hidden bg-muted">
                                <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                            </div>
                            <div>
                                <p className="font-medium">{item.name}</p>
                                <p className="text-sm text-muted-foreground">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.price)}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => decreaseCartQuantity(item.id)}>-</Button>
                                    <span>{item.cartQuantity}</span>
                                    <Button size="icon" variant="outline" className="h-6 w-6" onClick={() => addToCart(item)} disabled={!canAddMore}>+</Button>
                                </div>
                            </div>
                            </div>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => removeFromCart(item.id)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    )
                })}
              </div>
            ) : (
              <p className="text-muted-foreground text-center">Your cart is empty.</p>
            )}
          </ScrollArea>
        </div>
        {cart.length > 0 && (
            <DialogFooter className="sm:justify-between items-center gap-4 pt-4 border-t">
            <div className="text-lg font-bold">Total: {formattedTotalPrice}</div>
            <div className="flex items-center gap-2">
                <Button type="button" variant="outline" onClick={() => clearCart()}>Clear Cart</Button>
                <Button type="button" onClick={handleCheckout} disabled={cart.length === 0} className="w-full sm:w-auto">
                    Checkout
                </Button>
            </div>
            </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
