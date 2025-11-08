'use client';

import { createContext, useContext, useState, type ReactNode, useMemo } from 'react';
import type { CartItem, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { mockProducts } from '@/lib/mock-data';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  totalPrice: number;
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const { toast } = useToast();

  const handleAddToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem) {
        toast({
            title: "Already in Cart",
            description: `${product.name} is already in your cart.`,
            variant: "default",
        })
        return;
    }

    const newCart = [...cart, { ...product, quantity: 1 }];
    setCart(newCart);
    
    toast({
      title: "Added to Cart",
      description: `${product.name} has been added to your cart.`,
    })
  };

  const removeFromCart = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };
  
  const clearCart = () => {
    setCart([]);
  }

  const addProduct = (productData: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...productData,
      id: (products.length + 1).toString(),
    };
    setProducts(prevProducts => [...prevProducts, newProduct]);
    toast({
      title: "Product Listed!",
      description: `${newProduct.name} is now available for sale.`
    });
  }

  const cartCount = useMemo(() => cart.length, [cart]);

  const totalPrice = useMemo(() => cart.reduce((total, item) => total + item.price, 0), [cart]);

  return (
    <CartContext.Provider value={{ cart, addToCart: handleAddToCart, removeFromCart, clearCart, cartCount, totalPrice, products, addProduct }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
