"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';

export default function AuthGuard({children}) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.replace("/login");
        }
    }, [loading, user, router]);
    if (loading) {
        return (
            <div className="auth-guard-loading">
                <span className="auth-guard-spinner"></span>

                <p className="auth-guard-message">
                    Checking authentication...
                </p>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return children
}