'use client';

import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Trash2 } from 'lucide-react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

interface CartModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCheckout: () => void;
}

export function CartModal({ isOpen, onOpenChange, onCheckout }: CartModalProps) {
  const { cart, addToCart, decreaseCartQuantity, removeFromCart, clearCart, cartCount, totalPrice, getProductById } = useCart();
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();


  const handleCheckout = () => {
    if (!user || user.isAnonymous) {
      toast({
        title: "Please Login",
        description: "You need to be logged in to proceed to checkout.",
        variant: "destructive"
      });
      onOpenChange(false);
      router.push('/login');
      return;
    }
    onCheckout();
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
                {cart.map((item) => {
                    const productInStock = getProductById(item.id);
                    const canAddMore = productInStock && (productInStock.quantity > item.cartQuantity);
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
