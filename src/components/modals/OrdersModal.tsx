'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getFirebaseInstances } from '@/lib/firebase';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import type { Order } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';

interface OrdersModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function OrdersModal({ isOpen, onOpenChange }: OrdersModalProps) {
  const { user, appId } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!isOpen || !user || !appId) return;

      setLoading(true);
      const { db } = getFirebaseInstances();
      if (!db) {
          setLoading(false);
          return;
      };

      const ordersCollectionPath = `/artifacts/${appId}/users/${user.uid}/orders`;
      const q = query(collection(db, ordersCollectionPath), orderBy('orderDate', 'desc'));
      
      try {
        const querySnapshot = await getDocs(q);
        const fetchedOrders: Order[] = [];
        querySnapshot.forEach((doc) => {
          fetchedOrders.push({ id: doc.id, ...doc.data() } as Order);
        });
        setOrders(fetchedOrders);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [isOpen, user, appId]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>My Orders</DialogTitle>
          <DialogDescription>Here is a list of your past orders.</DialogDescription>
        </DialogHeader>
        <div className="my-4">
          <ScrollArea className="h-96">
            {loading ? (
                <div className="space-y-4">
                    {Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
            ) : orders.length > 0 ? (
              <div className="space-y-4 pr-6">
                {orders.map((order) => (
                  <div key={order.id} className="p-4 border rounded-lg flex justify-between items-center">
                    <div>
                      <p className="font-medium">
                        Order on {order.orderDate.toDate().toLocaleDateString()}
                      </p>
                      <p className="text-sm text-muted-foreground">{order.items.length} item(s)</p>
                    </div>
                    <div className="font-semibold text-primary">
                      {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(order.totalPrice)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center pt-10">You have no past orders.</p>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
