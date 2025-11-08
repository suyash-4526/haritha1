'use client';

import type { UserProfile } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Phone, MapPin } from 'lucide-react';

interface ProfileDisplayProps {
    profile: UserProfile;
}

export function ProfileDisplay({ profile }: ProfileDisplayProps) {
    const { name, contact, address } = profile;

    const fullAddress = `${address.floor}, ${address.house}, ${address.area}, ${address.landmark}, ${address.city}, ${address.state} - ${address.pincode}`;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Your Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                        <User className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Full Name</p>
                        <p className="font-medium">{name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                     <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                        <Phone className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Contact Number</p>
                        <p className="font-medium">{contact}</p>
                    </div>
                </div>
                <div className="flex items-start gap-4">
                     <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center mt-1">
                        <MapPin className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Address</p>
                        <p className="font-medium">{fullAddress}</p>
                    </div>
                </div>
                 <div className="pt-4 text-center">
                    <p className="text-xs text-muted-foreground">Profile information cannot be edited.</p>
                </div>
            </CardContent>
        </Card>
    );
}
