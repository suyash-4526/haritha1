'use client';

import { useState } from 'react';
import type { UserProfile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface ProfileFormProps {
    onSave: (profileData: Omit<UserProfile, 'id'>) => void;
}

export function ProfileForm({ onSave }: ProfileFormProps) {
    const [name, setName] = useState('');
    const [contact, setContact] = useState('');
    const [floor, setFloor] = useState('');
    const [house, setHouse] = useState('');
    const [area, setArea] = useState('');
    const [city, setCity] = useState('');
    const [landmark, setLandmark] = useState('');
    const [state, setState] = useState('');
    const [pincode, setPincode] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        onSave({
            name,
            contact,
            address: { floor, house, area, city, landmark, state, pincode }
        });
        // The parent component will handle the UI transition after save.
    };

    const isFormValid = name && contact && floor && house && area && city && landmark && state && pincode;

    return (
        <Card>
            <form onSubmit={(e) => e.preventDefault()}>
                <CardHeader>
                    <CardTitle>Complete Your Profile</CardTitle>
                    <CardDescription>This information is required and cannot be changed later.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="contact">Contact Number</Label>
                            <Input id="contact" type="tel" value={contact} onChange={(e) => setContact(e.target.value)} required />
                        </div>
                    </div>

                    <div className="space-y-4 rounded-lg border p-4">
                         <h3 className="text-lg font-medium">Address</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div className="space-y-2">
                                <Label htmlFor="floor">Floor No. / Apartment</Label>
                                <Input id="floor" value={floor} onChange={(e) => setFloor(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="house">House No. & Street</Label>
                                <Input id="house" value={house} onChange={(e) => setHouse(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="area">Area / Neighborhood</Label>
                                <Input id="area" value={area} onChange={(e) => setArea(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="city">City</Label>
                                <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="landmark">Landmark</Label>
                                <Input id="landmark" value={landmark} onChange={(e) => setLandmark(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="state">State</Label>
                                <Input id="state" value={state} onChange={(e) => setState(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="pincode">Pincode</Label>
                                <Input id="pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
                            </div>
                         </div>
                    </div>
                </CardContent>
                <CardFooter>
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button type="button" className="w-full" disabled={!isFormValid || isSaving}>
                                Save Profile
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. Once you save your profile, you will not be able to edit these details again. Please review your information carefully before proceeding.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleSubmit} disabled={isSaving}>
                                {isSaving ? 'Saving...' : 'Yes, Save My Profile'}
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </CardFooter>
            </form>
        </Card>
    );
}
