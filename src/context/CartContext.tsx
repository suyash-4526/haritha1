'use client';

import { createContext, useContext, useState, type ReactNode, useMemo, useEffect } from 'react';
import type { CartItem, Product, Order } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { mockProducts as initialProducts } from '@/lib/mock-data';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  decreaseCartQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  checkout: () => Promise<boolean>;
  cartCount: number;
  totalPrice: number;
  products: Product[];
  addProduct: (productData: Omit<Product, 'id' | 'sellerId' | 'sellerEmail'>) => Promise<void>;
  updateProduct: (updatedProduct: Product) => Promise<void>;
  getProductById: (productId: string) => Product | undefined;
  orders: Order[];
  addOrder: (order: Omit<Order, 'id'>) => void;
  isClient: boolean;
  isLoadingProducts: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Helper to create a user-specific key for localStorage
const getStorageKey = (key: string, userId: string | null) => {
    return userId ? `${key}_${userId}` : key;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const { user } = useUser();
  const router = useRouter();

  // In-memory state for products, initialized with mock data
  const [products, setProducts] = useState<Product[]>(() =>
    initialProducts.map((p, i) => ({
      ...p,
      id: `mock-${i + 1}`,
      sellerId: 'mock-seller',
      sellerEmail: 'mock.seller@example.com'
    }))
  );
  
  // State for cart and orders, loaded from localStorage
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);


  // Effect to set isClient flag
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Effect to load/save cart and orders from/to localStorage when user changes
  useEffect(() => {
    if (isClient) {
      try {
        const cartKey = getStorageKey('cart', user?.uid || null);
        const savedCart = localStorage.getItem(cartKey);
        setCart(savedCart ? JSON.parse(savedCart) : []);

        const ordersKey = getStorageKey('orders', user?.uid || null);
        const savedOrders = localStorage.getItem(ordersKey);
        setOrders(savedOrders ? JSON.parse(savedOrders) : []);

      } catch (e) {
        console.error("Failed to access localStorage", e);
        setCart([]);
        setOrders([]);
      }
    }
  }, [isClient, user]);

  // Effect to save cart to localStorage when it changes
  useEffect(() => {
    if (isClient) {
      try {
        const cartKey = getStorageKey('cart', user?.uid || null);
        localStorage.setItem(cartKey, JSON.stringify(cart));
      } catch (e) {
        console.error("Failed to save cart to localStorage", e);
      }
    }
  }, [cart, isClient, user]);

    // Effect to save orders to localStorage when they change
    useEffect(() => {
        if (isClient) {
            try {
                const ordersKey = getStorageKey('orders', user?.uid || null);
                localStorage.setItem(ordersKey, JSON.stringify(orders));
            } catch (e) {
                console.error("Failed to save orders to localStorage", e);
            }
        }
    }, [orders, isClient, user]);


  const getProductById = (productId: string) => {
    return products.find(p => p.id === productId);
  };

  const handleAddToCart = (product: Product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        const productInStock = getProductById(product.id);
        if (productInStock && existingItem.cartQuantity < productInStock.quantity) {
          return prevCart.map(item =>
            item.id === product.id
              ? { ...item, cartQuantity: item.cartQuantity + 1 }
              : item
          );
        } else {
           toast({
            title: "Out of Stock",
            description: `No more ${product.name} available.`,
            variant: "destructive",
          });
          return prevCart;
        }
      } else {
        if (product.quantity > 0) {
            toast({
              title: "Added to Cart",
              description: `1 x ${product.name} has been added to your cart.`,
            });
            return [...prevCart, { ...product, cartQuantity: 1 }];
        } else {
            toast({
                title: "Out of Stock",
                description: `${product.name} is currently out of stock.`,
                variant: "destructive",
            });
            return prevCart;
        }
      }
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

  const checkout = async (): Promise<boolean> => {
     // Simulate stock update
    setProducts(currentProducts => {
        const newProducts = [...currentProducts];
        for (const cartItem of cart) {
            const productIndex = newProducts.findIndex(p => p.id === cartItem.id);
            if (productIndex !== -1) {
                const newQuantity = newProducts[productIndex].quantity - cartItem.cartQuantity;
                if (newQuantity < 0) {
                     toast({
                        title: "Checkout Failed",
                        description: `Not enough stock for ${cartItem.name}.`,
                        variant: "destructive"
                    });
                    // This is a simple simulation; a real app would handle this more robustly
                    throw new Error("Not enough stock");
                }
                newProducts[productIndex].quantity = newQuantity;
            }
        }
        return newProducts;
    });

    return true; // Simulate successful checkout
  }

  const addOrder = (order: Omit<Order, 'id'>) => {
    const newOrder = { ...order, id: new Date().toISOString() };
    setOrders(prevOrders => [newOrder, ...prevOrders]);
  };

  const addProduct = async (productData: Omit<Product, 'id' | 'sellerId' | 'sellerEmail'>) => {
    if (!user || user.isAnonymous) {
        toast({
            title: "Authentication Error",
            description: "You must be signed in to sell a product.",
            variant: "destructive",
        });
        router.push('/login');
        throw new Error("User not authenticated");
    }
    
    const newProduct: Product = {
      id: `new-${new Date().getTime()}`,
      ...productData,
      sellerId: user.uid,
      sellerEmail: user.email || 'anonymous',
    };
    
    setProducts(prev => [newProduct, ...prev]);

    toast({
        title: "Product Listed!",
        description: `${productData.name} is now available for sale.`
    });
  }

  const updateProduct = async (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    toast({
      title: "Product Updated",
      description: `${updatedProduct.name} has been successfully updated.`,
    });
  };

  const cartCount = useMemo(() => cart.reduce((total, item) => total + item.cartQuantity, 0), [cart]);

  const totalPrice = useMemo(() => cart.reduce((total, item) => total + item.price * item.cartQuantity, 0), [cart]);

  return (
    <CartContext.Provider value={{ 
        cart,
        addToCart: handleAddToCart, 
        decreaseCartQuantity, 
        removeFromCart, 
        clearCart, 
        checkout, 
        cartCount, 
        totalPrice, 
        products: products || [],
        addProduct, 
        updateProduct, 
        getProductById,
        orders,
        addOrder,
        isClient, 
        isLoadingProducts: false // Not loading from a remote source
    }}>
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
