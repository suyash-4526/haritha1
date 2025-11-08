export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'organic' | 'inorganic';
  imageUrl: string;
  quantity: number;
}

export type CartItem = Product & {
  cartQuantity: number;
};

export interface Order {
  id: string;
  items: CartItem[];
  totalPrice: number;
  orderDate: Date;
}
