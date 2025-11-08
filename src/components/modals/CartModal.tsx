'use client';

import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { getFirebaseInstances } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface CartModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  openAuthModal: () => void;
}

export function CartModal({ isOpen, onOpenChange, openAuthModal }: CartModalProps) {
  const { cart, removeFromCart, clearCart, cartCount, totalPrice } = useCart();
  const { user, isAnonymous, appId } = useAuth();
  const { toast } = useToast();

  const handleCheckout = async () => {
    if (!user || isAnonymous) {
      onOpenChange(false);
      openAuthModal();
      return;
    }
    
    if (!appId) {
        toast({ title: "Error", description: "App is not properly configured.", variant: "destructive"});
        return;
    }

    const { db } = getFirebaseInstances();
    if (!db) {
        toast({ title: "Error", description: "Database not available.", variant: "destructive"});
        return;
    }
    
    const ordersCollectionPath = `/artifacts/${appId}/users/${user.uid}/orders`;

    try {
        await addDoc(collection(db, ordersCollectionPath), {
            items: cart,
            totalPrice: totalPrice,
            orderDate: serverTimestamp()
        });
        toast({
            title: "Success!",
            description: "Your order has been placed."
        });
        clearCart();
        onOpenChange(false);
    } catch (error) {
        console.error("Error placing order:", error);
        toast({
            title: "Order Failed",
            description: "There was an issue placing your order. Please try again.",
            variant: "destructive"
        });
    }
  };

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
                {cart.map((item, index) => (
                  <div key={`${item.id}-${index}`} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="relative h-16 w-16 rounded-md overflow-hidden bg-muted">
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                       </div>
                       <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.price)}</p>
                       </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removeFromCart(item.id)}>Remove</Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center">Your cart is empty.</p>
            )}
          </ScrollArea>
        </div>
        <DialogFooter className="sm:justify-between items-center gap-4 pt-4 border-t">
          <div className="text-lg font-bold">Total: {formattedTotalPrice}</div>
          <Button type="button" onClick={handleCheckout} disabled={cart.length === 0} className="w-full sm:w-auto">
            Checkout
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
