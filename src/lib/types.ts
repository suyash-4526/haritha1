export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'organic' | 'inorganic';
  imageUrl: string;
  quantity: number;
  // The following are not used in the UI but are good for backend rules
  sellerId?: string;
  sellerEmail?: string;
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

export interface UserProfile {
  id: string;
  name: string;
  contact: string;
  address: {
    floor: string;
    house: string;
    area: string;
    city: string;
    landmark: string;
    state: string;
    pincode: string;
  };
}

export interface OrderDetails {
  orderId: string;
  expectedDelivery: Date;
  deliveryAddress: string;
  userName: string;
  userContact: string;
  paymentMethod: string;
  items: CartItem[];
  totalPrice: number;
}
