'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirebaseInstances } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AuthModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const authSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type AuthFormData = z.infer<typeof authSchema>;

export function AuthModal({ isOpen, onOpenChange }: AuthModalProps) {
  const [error, setError] = useState<string | null>(null);
  const { register: registerLogin, handleSubmit: handleLoginSubmit } = useForm<AuthFormData>({ resolver: zodResolver(authSchema) });
  const { register: registerSignup, handleSubmit: handleSignupSubmit } = useForm<AuthFormData>({ resolver: zodResolver(authSchema) });

  const onLogin = async (data: AuthFormData) => {
    setError(null);
    const { auth } = getFirebaseInstances();
    if (!auth) return;
    try {
      await signInWithEmailAndPassword(auth, data.email, data.password);
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const onSignup = async (data: AuthFormData) => {
    setError(null);
    const { auth } = getFirebaseInstances();
    if (!auth) return;
    try {
      await createUserWithEmailAndPassword(auth, data.email, data.password);
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Welcome to Haritha Hub</DialogTitle>
          <DialogDescription>Login or create an account to continue.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <Input id="login-email" type="email" {...registerLogin('email')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input id="login-password" type="password" {...registerLogin('password')} />
              </div>
              <Button type="submit" className="w-full">Login</Button>
            </form>
          </TabsContent>
          <TabsContent value="signup">
            <form onSubmit={handleSignupSubmit(onSignup)} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input id="signup-email" type="email" {...registerSignup('email')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <Input id="signup-password" type="password" {...registerSignup('password')} />
              </div>
              <Button type="submit" className="w-full">Create Account</Button>
            </form>
          </TabsContent>
        </Tabs>
        {error && <p className="text-sm font-medium text-destructive text-center">{error}</p>}
      </DialogContent>
    </Dialog>
  );
}
