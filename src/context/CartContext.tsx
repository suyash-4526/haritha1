'use client';

import { createContext, useContext, useState, type ReactNode, useMemo, useEffect } from 'react';
import type { CartItem, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useRouter } from 'next/navigation';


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
  const { user } = useUser();
  const router = useRouter();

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
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        // Check against available stock
        const productInStock = products.find(p => p.id === product.id);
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
    if (isClient) {
        localStorage.removeItem('cart');
    }
  }

  const checkout = async (): Promise<boolean> => {
    if (!firestore) {
        toast({ title: "Error", description: "Database not connected.", variant: "destructive" });
        return false;
    }

    const batch = writeBatch(firestore);
    let canCheckout = true;
    
    // Create a temporary, up-to-date view of products for validation
    const currentProductState = productsFromDb || [];

    for (const cartItem of cart) {
        const productData = currentProductState.find(p => p.id === cartItem.id);
        if (!productData || productData.quantity < cartItem.cartQuantity) {
            toast({
                title: `Not enough stock for ${cartItem.name}`,
                description: `Only ${productData?.quantity || 0} left in stock. Please update your cart.`,
                variant: "destructive",
            });
            canCheckout = false;
            break; // Exit the loop early
        }
    }

    if (!canCheckout) return false;

    cart.forEach(cartItem => {
        const productRef = doc(firestore, "products", cartItem.id);
        const productData = currentProductState.find(p => p.id === cartItem.id);
        if (productData) {
            const newQuantity = productData.quantity - cartItem.cartQuantity;
            batch.update(productRef, { quantity: newQuantity });
        }
    });

    try {
        await batch.commit();
        // The cart is cleared in the CheckoutModal after the order is saved.
        return true;
    } catch (err) {
        console.error("Checkout failed:", err);
        toast({
            title: "Checkout Failed",
            description: "There was an error updating product stock. Please try again.",
            variant: "destructive"
        });
        return false;
    }
  }

  const addProduct = (productData: Omit<Product, 'id' | 'sellerId' | 'sellerEmail'>) => {
    if (!user || user.isAnonymous) {
        toast({
            title: "Authentication Error",
            description: "You must be signed in to sell a product.",
            variant: "destructive",
        });
        router.push('/login');
        return;
    }
    if (!productsCollection){
       toast({
            title: "Error",
            description: "Database not connected.",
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
