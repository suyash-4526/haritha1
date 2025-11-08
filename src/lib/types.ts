import type { Timestamp } from 'firebase/firestore';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'organic' | 'inorganic';
  imageUrl: string;
  sellerId: string;
  sellerEmail: string;
}

export type CartItem = Product & {
  quantity: 1; // For now, quantity is always 1
};

export interface Order {
  id: string;
  items: CartItem[];
  totalPrice: number;
  orderDate: Timestamp;
}
