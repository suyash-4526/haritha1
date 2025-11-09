
'use client';

import { useEffect, useState } from 'react';
import type { Order } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Skeleton } from './ui/skeleton';
import { format } from 'date-fns';
import Image from 'next/image';

interface OrderHistoryProps {
    userId: string;
}

export function OrderHistory({ userId }: OrderHistoryProps) {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (userId) {
            setIsLoading(true);
            const savedOrders: Order[] = JSON.parse(localStorage.getItem('orders') || '[]');
            const userOrders = savedOrders
                .filter(order => order.buyerId === userId)
                .map(order => ({
                    ...order,
                    orderDate: new Date(order.orderDate),
                    expectedDelivery: new Date(order.expectedDelivery),
                }))
                .sort((a, b) => b.orderDate.getTime() - a.orderDate.getTime());
            
            // Simulate loading
            setTimeout(() => {
                setOrders(userOrders);
                setIsLoading(false);
            }, 500);
        } else {
            setIsLoading(false);
        }
    }, [userId]);

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                </CardContent>
            </Card>
        );
    }
    
    if (!orders || orders.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Order History</CardTitle>
                    <CardDescription>A record of all the orders you have placed.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground">You haven't placed any orders yet.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Order History</CardTitle>
                <CardDescription>A record of all the orders you have placed.</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full">
                    {orders.map(order => (
                        <AccordionItem value={order.orderId} key={order.orderId}>
                            <AccordionTrigger>
                                <div className="flex justify-between w-full pr-4">
                                    <div>
                                        <p className="font-semibold">Order ID: {order.orderId}</p>
                                        <p className="text-sm text-muted-foreground">Placed on: {format(order.orderDate, 'PPP')}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(order.totalPrice)}</p>
                                        <p className="text-sm text-muted-foreground">{order.items.length} item(s)</p>
                                    </div>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="space-y-4">
                                    <div>
                                        <h4 className="font-medium mb-2">Items</h4>
                                        <div className='border rounded-md p-2 space-y-2'>
                                            {order.items.map(item => (
                                                <div key={item.id} className="flex items-center gap-4">
                                                    <div className="relative h-12 w-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
                                                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                                                    </div>
                                                    <div className='flex-grow'>
                                                        <p className='font-medium'>{item.name}</p>
                                                        <p className='text-xs text-muted-foreground'>Qty: {item.cartQuantity}</p>
                                                    </div>
                                                    <p className='font-medium text-sm'>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.price * item.cartQuantity)}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                     <div>
                                        <h4 className="font-medium">Delivery To:</h4>
                                        <p className='text-sm text-muted-foreground whitespace-pre-wrap'>{order.deliveryAddress}</p>
                                     </div>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
        </Card>
    );
}
