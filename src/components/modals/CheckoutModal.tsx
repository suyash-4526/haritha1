'use client';

import { useState, useEffect } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { doc } from 'firebase/firestore';
import type { UserProfile, OrderDetails, Order } from '@/lib/types';
import { addDays } from 'date-fns';
import { Skeleton } from '../ui/skeleton';
import { ScrollArea } from '../ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

interface CheckoutModalProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onConfirmCheckout: (details: OrderDetails) => void;
}

export function CheckoutModal({ isOpen, onOpenChange, onConfirmCheckout }: CheckoutModalProps) {
    const { checkout, cart, totalPrice, clearCart, addOrder } = useCart();
    const { user } = useUser();
    const firestore = useFirestore();
    const { toast } = useToast();

    const [addressOption, setAddressOption] = useState('default');
    const [customAddress, setCustomAddress] = useState('');
    const [deliveryInstructions, setDeliveryInstructions] = useState('');
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    
    const userProfileRef = useMemoFirebase(() => {
        if (!user || user.isAnonymous) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

    useEffect(() => {
        if (!isOpen) {
            // Reset state when modal closes
            setAddressOption('default');
            setCustomAddress('');
            setDeliveryInstructions('');
            setIsPlacingOrder(false);
        }
    }, [isOpen]);

    const handleConfirm = async () => {
        if (!userProfile || !user) return;
        setIsPlacingOrder(true);

        const finalAddress = addressOption === 'default'
            ? `${userProfile.address.floor}, ${userProfile.address.house}, ${userProfile.address.area}, ${userProfile.address.landmark}, ${userProfile.address.city}, ${userProfile.address.state} - ${userProfile.address.pincode}`
            : customAddress;

        if (!finalAddress) {
            toast({
                title: "Address Required",
                description: "Please select or enter a delivery address.",
                variant: "destructive"
            })
            setIsPlacingOrder(false);
            return;
        }
        
        try {
            const checkoutSuccess = await checkout(); 

            if (checkoutSuccess) {
                const randomDays = Math.floor(Math.random() * 5) + 1;
                const deliveryDate = addDays(new Date(), randomDays);
                const orderId = Math.random().toString(36).substr(2, 8).toUpperCase();

                const order: Omit<Order, 'id'> = {
                    orderId,
                    buyerId: user.uid,
                    buyerName: userProfile.name,
                    buyerContact: userProfile.contact,
                    deliveryAddress: finalAddress + (deliveryInstructions ? `\nInstructions: ${deliveryInstructions}`: ''),
                    paymentMethod: 'Cash on Delivery',
                    items: cart,
                    totalPrice,
                    orderDate: new Date().toISOString(),
                    expectedDelivery: deliveryDate.toISOString(),
                }
                
                // Save order to localStorage via context
                addOrder(order);
                
                const clientOrderDetails: OrderDetails = {
                    ...order,
                    userName: userProfile.name,
                    userContact: userProfile.contact,
                    expectedDelivery: deliveryDate,
                    orderDate: new Date(),
                };

                clearCart(); 
                onConfirmCheckout(clientOrderDetails);
            }
        } catch (e) {
            // Checkout function will show a toast on failure
            console.error(e);
        } finally {
            setIsPlacingOrder(false);
        }
    };

    const isConfirmDisabled = (addressOption === 'custom' && !customAddress) || isProfileLoading || isPlacingOrder;

    if (!user || (!userProfile && !isProfileLoading)) {
         return (
            <Dialog open={isOpen} onOpenChange={onOpenChange}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Profile Not Found</DialogTitle>
                        <DialogDescription>Please complete your profile before checking out.</DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
        );
    }
    
    const defaultAddress = userProfile ? `${userProfile.address.floor}, ${userProfile.address.house}, ${userProfile.address.area}, ${userProfile.address.city}, ${userProfile.address.state} - ${userProfile.address.pincode}` : '';


    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Confirm Your Order</DialogTitle>
                    <DialogDescription>Review your details before placing the order.</DialogDescription>
                </DialogHeader>
                 <ScrollArea className="max-h-[60vh] pr-6">
                    <div className="space-y-6 py-4">
                        {isProfileLoading ? (
                             <div className="space-y-4">
                                <Skeleton className="h-8 w-1/3" />
                                <Skeleton className="h-20 w-full" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        ) : userProfile && (
                             <>
                                <div>
                                    <h3 className='font-medium mb-2'>Shipping Information</h3>
                                    <p className='text-sm'><span className='font-semibold'>Name:</span> {userProfile.name}</p>
                                    <p className='text-sm'><span className='font-semibold'>Contact:</span> {userProfile.contact}</p>
                                </div>

                                <div>
                                    <Label>Delivery Address</Label>
                                    <RadioGroup value={addressOption} onValueChange={setAddressOption} className="mt-2 space-y-2">
                                        <div className="flex items-start space-x-2">
                                            <RadioGroupItem value="default" id="default-address" className="mt-1" />
                                            <Label htmlFor="default-address" className='font-normal text-sm leading-tight'>{defaultAddress}</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="custom" id="custom-address" />
                                            <Label htmlFor="custom-address" className='font-normal'>Use a different address</Label>
                                        </div>
                                    </RadioGroup>

                                    {addressOption === 'custom' && (
                                        <Textarea
                                            placeholder="Enter your full delivery address"
                                            value={customAddress}
                                            onChange={(e) => setCustomAddress(e.target.value)}
                                            className="mt-2"
                                        />
                                    )}
                                </div>

                                <div>
                                    <Label htmlFor="instructions">Delivery Instructions (Optional)</Label>
                                    <Textarea
                                        id="instructions"
                                        placeholder="e.g., Leave at the front door"
                                        value={deliveryInstructions}
                                        onChange={(e) => setDeliveryInstructions(e.target.value)}
                                    />
                                </div>
                                
                                <div>
                                    <h3 className='font-medium'>Payment Method</h3>
                                    <p className='text-sm text-muted-foreground'>Cash on Delivery</p>
                                </div>
                            </>
                        )}
                    </div>
                </ScrollArea>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPlacingOrder}>Cancel</Button>
                    <Button type="button" onClick={handleConfirm} disabled={isConfirmDisabled}>
                        {isPlacingOrder ? 'Placing Order...' : 'Place Order (COD)'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
