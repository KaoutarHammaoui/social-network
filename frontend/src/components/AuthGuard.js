"use client";

import { useEffect } from 'react';
import { useRouter,usePathname } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';

export default function AuthGuard({children}) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        async function verifySession() {
            const response = await fetch(
                `http://${window.location.hostname}:8080/api/auth/me`,
                {
                    credentials: "include",
                    cache: "no-store",
                }
            );

            if (response.status === 401) {
                router.replace("/login");
            }
        }

        verifySession();
    }, [pathname, router]);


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