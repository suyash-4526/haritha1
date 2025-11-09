'use client';

import { createContext, useContext, useState, type ReactNode, useMemo, useEffect } from 'react';
import type { CartItem, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { useRouter } from 'next/navigation';
import { collection, writeBatch, doc } from 'firebase/firestore';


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
  addProduct: (product: Omit<Product, 'id' | 'sellerId' | 'sellerEmail'>) => Promise<void>;
  updateProduct: (updatedProduct: Product) => Promise<void>;
  getProductById: (productId: string) => Product | undefined;
  isClient: boolean;
  isLoadingProducts: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const { user } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const productsCollectionRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'products');
  }, [firestore]);

  const { data: products, isLoading: isLoadingProducts } = useCollection<Product>(productsCollectionRef);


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
      try {
        localStorage.setItem('cart', JSON.stringify(cart));
      } catch (e) {
        console.error("Failed to save cart to localStorage", e);
      }
    }
  }, [cart, isClient]);


  const getProductById = (productId: string) => {
    return products?.find(p => p.id === productId);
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
    if (!firestore) return false;

    const batch = writeBatch(firestore);
    let canCheckout = true;
    
    const currentProductState = products || [];

    for (const cartItem of cart) {
        const productInStock = currentProductState.find(p => p.id === cartItem.id);
        if (!productInStock || productInStock.quantity < cartItem.cartQuantity) {
            toast({
                title: `Not enough stock for ${cartItem.name}`,
                description: `Only ${productInStock?.quantity || 0} left in stock. Please update your cart.`,
                variant: "destructive",
            });
            canCheckout = false;
            break; 
        }
        const productRef = doc(firestore, "products", cartItem.id);
        const newQuantity = productInStock.quantity - cartItem.cartQuantity;
        batch.update(productRef, { quantity: newQuantity });
    }

    if (!canCheckout) return false;

    try {
        await batch.commit();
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
    if (!productsCollectionRef) {
        throw new Error("Firestore not initialized");
    }
    
    const newProduct: Omit<Product, 'id'> = {
      ...productData,
      sellerId: user.uid,
      sellerEmail: user.email || 'anonymous',
    };
    
    await addDocumentNonBlocking(productsCollectionRef, newProduct);

    toast({
        title: "Product Listed!",
        description: `${productData.name} is now available for sale.`
    });
  }

  const updateProduct = async (updatedProduct: Product) => {
    if (!firestore) throw new Error("Firestore not initialized");

    const productRef = doc(firestore, 'products', updatedProduct.id);
    await updateDocumentNonBlocking(productRef, updatedProduct);
    
    toast({
      title: "Product Updated",
      description: `${updatedProduct.name} has been successfully updated.`,
    });
  };

  const cartCount = useMemo(() => cart.reduce((total, item) => total + item.cartQuantity, 0), [cart]);

  const totalPrice = useMemo(() => cart.reduce((total, item) => total + item.price * item.cartQuantity, 0), [cart]);

  return (
    <CartContext.Provider value={{ cart, addToCart: handleAddToCart, decreaseCartQuantity, removeFromCart, clearCart, checkout, cartCount, totalPrice, products: products || [], addProduct, updateProduct, getProductById, isClient, isLoadingProducts }}>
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
