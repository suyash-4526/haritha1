'use client';

import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import type { OrderDetails } from '@/lib/types';
import { ScrollArea } from '../ui/scroll-area';
import Image from 'next/image';
import { PartyPopper } from 'lucide-react';

interface OrderConfirmationModalProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    orderDetails: OrderDetails;
}

export function OrderConfirmationModal({ isOpen, onOpenChange, orderDetails }: OrderConfirmationModalProps) {

    const formattedTotalPrice = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
    }).format(orderDetails.totalPrice);

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader className='text-center items-center'>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 mb-2">
                        <PartyPopper className="h-6 w-6 text-green-600" />
                    </div>
                    <DialogTitle>Order Placed Successfully!</DialogTitle>
                    <DialogDescription>Thank you for your purchase. Here is your order summary.</DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[60vh] pr-6">
                    <div className="space-y-4 py-4 text-sm">
                        <div className='p-3 bg-muted rounded-md'>
                            <p><span className='font-semibold'>Order ID:</span> {orderDetails.orderId}</p>
                            <p><span className='font-semibold'>Expected Delivery:</span> {format(new Date(orderDetails.expectedDelivery), 'PPP')}</p>
                        </div>

                        <div className="space-y-2">
                            <h4 className="font-semibold">Delivery To:</h4>
                            <p className='font-medium'>{orderDetails.userName} ({orderDetails.userContact})</p>
                            <p className='text-muted-foreground whitespace-pre-wrap'>{orderDetails.deliveryAddress}</p>
                        </div>

                        <div className="space-y-2">
                            <h4 className="font-semibold">Items Ordered:</h4>
                            <div className='border rounded-md p-2 space-y-2'>
                                {orderDetails.items.map(item => (
                                    <div key={item.id} className="flex items-center gap-4">
                                        <div className="relative h-12 w-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
                                            <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                                        </div>
                                        <div className='flex-grow'>
                                            <p className='font-medium'>{item.name}</p>
                                            <p className='text-xs text-muted-foreground'>Qty: {item.cartQuantity}</p>
                                        </div>
                                        <p className='font-medium'>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.price * item.cartQuantity)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        <div className="space-y-2 pt-2 border-t">
                            <div className="flex justify-between">
                                <p>Payment Method:</p>
                                <p className='font-medium'>{orderDetails.paymentMethod}</p>
                            </div>
                            <div className="flex justify-between text-lg font-bold">
                                <p>Total:</p>
                                <p>{formattedTotalPrice}</p>
                            </div>
                        </div>
                    </div>
                </ScrollArea>

                <DialogFooter>
                    <Button type="button" className="w-full" onClick={() => onOpenChange(false)}>
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
