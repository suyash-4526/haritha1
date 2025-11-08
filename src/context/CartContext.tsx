'use client';

import { createContext, useContext, useState, type ReactNode, useMemo, useEffect } from 'react';
import type { CartItem, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useAuth, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  decreaseCartQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkout: () => void;
  cartCount: number;
  totalPrice: number;
  products: Product[];
  addProduct: (product: Omit<Product, 'id' | 'sellerId' | 'sellerEmail'>) => void;
  getProductById: (productId: string) => Product | undefined;
  isClient: boolean;
  isLoadingProducts: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const firestore = useFirestore();
  const { user } = useAuth();

  const productsCollection = useMemoFirebase(() => collection(firestore, 'products'), [firestore]);
  const { data: productsFromDb, isLoading: isLoadingProducts } = useCollection<Product>(productsCollection);

  const products = useMemo(() => productsFromDb || [], [productsFromDb]);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
      } catch (e) {
        console.error("Failed to parse cart from localStorage", e);
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    if(isClient) {
      localStorage.setItem('cart', JSON.stringify(cart));
    }
  }, [cart, isClient]);


  const getProductById = (productId: string) => {
    return products.find(p => p.id === productId);
  };

  const handleAddToCart = (product: Product) => {
    const productInCart = cart.find((item) => item.id === product.id);
    const productInStock = products.find(p => p.id === product.id);

    if (!productInStock) return;

    const availableStock = productInStock.quantity;
    const cartQuantity = productInCart ? productInCart.cartQuantity : 0;

    if (cartQuantity >= availableStock) {
        toast({
            title: "Out of Stock",
            description: `No more ${product.name} available.`,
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
  };
  
  const removeFromCart = (productId: string) => {
    const itemInCart = cart.find(item => item.id === productId);
    if (!itemInCart) return;

    setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  }

  const checkout = () => {
    const batch = writeBatch(firestore);

    cart.forEach(cartItem => {
        const productRef = doc(firestore, "products", cartItem.id);
        const productData = products.find(p => p.id === cartItem.id);
        if (productData) {
            const newQuantity = productData.quantity - cartItem.cartQuantity;
            batch.update(productRef, { quantity: newQuantity });
        }
    });

    batch.commit().then(() => {
        setCart([]);
        toast({
            title: "Success!",
            description: "Your order has been placed."
        });
    }).catch(err => {
        console.error("Checkout failed:", err);
        toast({
            title: "Checkout Failed",
            description: "There was an error placing your order. Please try again.",
            variant: "destructive"
        });
    });
  }

  const addProduct = (productData: Omit<Product, 'id'>) => {
    if (!user) {
        toast({
            title: "Authentication Error",
            description: "You must be signed in to sell a product.",
            variant: "destructive",
        });
        return;
    }

    const newProduct: Omit<Product, 'id'> = {
      ...productData,
      sellerId: user.uid,
      sellerEmail: user.email || 'anonymous',
    };
    
    addDocumentNonBlocking(productsCollection, newProduct).then(() => {
        toast({
          title: "Product Listed!",
          description: `${productData.name} is now available for sale.`
        });
    });
  }

  const cartCount = useMemo(() => cart.reduce((total, item) => total + item.cartQuantity, 0), [cart]);

  const totalPrice = useMemo(() => cart.reduce((total, item) => total + item.price * item.cartQuantity, 0), [cart]);

  return (
    <CartContext.Provider value={{ cart, addToCart: handleAddToCart, decreaseCartQuantity, removeFromCart, clearCart, checkout, cartCount, totalPrice, products, addProduct, getProductById, isClient, isLoadingProducts }}>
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
