'use client';

import { CartProvider } from "@/context/CartContext";
import type { ReactNode } from "react";
import { FirebaseClientProvider } from "@/firebase";

export function Providers({ children }: { children: ReactNode }) {
    return (
        <FirebaseClientProvider>
            <CartProvider>
                {children}
            </CartProvider>
        </FirebaseClientProvider>
    );
}
