'use client';

import { createContext, useContext, useState, type ReactNode, useMemo } from 'react';
import type { CartItem, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { mockProducts } from '@/lib/mock-data';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  decreaseCartQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  totalPrice: number;
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  getProductById: (productId: string) => Product | undefined;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const { toast } = useToast();

  const getProductById = (productId: string) => {
    return products.find(p => p.id === productId);
  };

  const handleAddToCart = (product: Product) => {
    // Check if there is stock available
    const productInStock = products.find(p => p.id === product.id);
    if (!productInStock || productInStock.quantity <= 0) {
      toast({
        title: "Out of Stock",
        description: `${product.name} is currently out of stock.`,
        variant: "destructive",
      });
      return;
    }

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, cartQuantity: item.cartQuantity + 1 }
            : item
        );
      } else {
        return [...prevCart, { ...product, cartQuantity: 1 }];
      }
    });

    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === product.id ? { ...p, quantity: p.quantity - 1 } : p
      )
    );
    
    toast({
      title: "Added to Cart",
      description: `1 x ${product.name} has been added to your cart.`,
    });
  };

  const decreaseCartQuantity = (productId: string) => {
    const itemInCart = cart.find(item => item.id === productId);
    if (!itemInCart) return;

    if (itemInCart.cartQuantity > 1) {
        setCart(prevCart => prevCart.map(item => item.id === productId ? {...item, cartQuantity: item.cartQuantity - 1} : item));
    } else {
        setCart(prevCart => prevCart.filter(item => item.id !== productId));
    }

    setProducts(prevProducts => prevProducts.map(p => p.id === productId ? {...p, quantity: p.quantity + 1} : p));
  };
  
  const removeFromCart = (productId: string) => {
    const itemInCart = cart.find(item => item.id === productId);
    if (!itemInCart) return;

    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
    setProducts(prevProducts => prevProducts.map(p => p.id === productId ? {...p, quantity: p.quantity + itemInCart.cartQuantity} : p))
  };

  const clearCart = () => {
    // Return quantities to stock
    setProducts(prevProducts => {
        const newProducts = [...prevProducts];
        cart.forEach(cartItem => {
            const productIndex = newProducts.findIndex(p => p.id === cartItem.id);
            if(productIndex !== -1) {
                newProducts[productIndex].quantity += cartItem.cartQuantity;
            }
        });
        return newProducts;
    });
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

  const cartCount = useMemo(() => cart.reduce((total, item) => total + item.cartQuantity, 0), [cart]);

  const totalPrice = useMemo(() => cart.reduce((total, item) => total + item.price * item.cartQuantity, 0), [cart]);

  return (
    <CartContext.Provider value={{ cart, addToCart: handleAddToCart, decreaseCartQuantity, removeFromCart, clearCart, cartCount, totalPrice, products, addProduct, getProductById }}>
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
