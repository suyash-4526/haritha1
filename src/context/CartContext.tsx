'use client';

import { createContext, useContext, useState, type ReactNode, useMemo, useEffect } from 'react';
import type { CartItem, Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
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
  updateProduct: (updatedProduct: Product) => void;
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

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);


  useEffect(() => {
    setIsClient(true);
    // Load products from local storage on client
    let localProducts: Product[] = [];
    try {
      const stored = localStorage.getItem('products');
      if (stored) {
        localProducts = JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to parse products from localStorage", e);
    }
    
    // Simulate loading
    setTimeout(() => {
      setProducts(localProducts);
      setIsLoadingProducts(false);
    }, 500);
  }, []);

  useEffect(() => {
    if (isClient) {
        try {
            localStorage.setItem('products', JSON.stringify(products));
        } catch (e) {
            console.error("Failed to save products to localStorage", e);
        }
    }
  }, [products, isClient])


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
    let canCheckout = true;
    
    // Create a temporary, up-to-date view of products for validation
    const currentProductState = products;
    const updatedProducts = [...currentProductState];

    for (const cartItem of cart) {
        const productIndex = updatedProducts.findIndex(p => p.id === cartItem.id);
        if (productIndex === -1 || updatedProducts[productIndex].quantity < cartItem.cartQuantity) {
            toast({
                title: `Not enough stock for ${cartItem.name}`,
                description: `Only ${updatedProducts[productIndex]?.quantity || 0} left in stock. Please update your cart.`,
                variant: "destructive",
            });
            canCheckout = false;
            break; // Exit the loop early
        }
    }

    if (!canCheckout) return false;

    cart.forEach(cartItem => {
        const productIndex = updatedProducts.findIndex(p => p.id === cartItem.id);
        if (productIndex !== -1) {
            const newQuantity = updatedProducts[productIndex].quantity - cartItem.cartQuantity;
            updatedProducts[productIndex] = { ...updatedProducts[productIndex], quantity: newQuantity};
        }
    });

    try {
        setProducts(updatedProducts);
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
    
    const newProduct: Product = {
      ...productData,
      id: Math.random().toString(36).substr(2, 9),
      sellerId: user.uid,
      sellerEmail: user.email || 'anonymous',
    };
    
    setProducts(prevProducts => [...prevProducts, newProduct]);

    toast({
        title: "Product Listed!",
        description: `${productData.name} is now available for sale.`
    });
  }

  const updateProduct = (updatedProduct: Product) => {
    setProducts(prevProducts => prevProducts.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    toast({
      title: "Product Updated",
      description: `${updatedProduct.name} has been successfully updated.`,
    });
  };

  const cartCount = useMemo(() => cart.reduce((total, item) => total + item.cartQuantity, 0), [cart]);

  const totalPrice = useMemo(() => cart.reduce((total, item) => total + item.price * item.cartQuantity, 0), [cart]);

  return (
    <CartContext.Provider value={{ cart, addToCart: handleAddToCart, decreaseCartQuantity, removeFromCart, clearCart, checkout, cartCount, totalPrice, products, addProduct, updateProduct, getProductById, isClient, isLoadingProducts }}>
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
