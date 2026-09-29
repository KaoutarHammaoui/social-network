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

    /* =========================================================
       AUTH GUARD - PRESENTATION ONLY
       ---------------------------------------------------------
       NOT CHANGED: the redirect effect, its dependency array, the three
       branches (`loading` -> message, `!user` -> null, otherwise children),
       and the bare `return children`.

       WHAT CHANGED
       `.loading` / `.loading__label` on the pending message.

       WHY
       This state renders *instead of* the whole app while the session is
       being resolved, so it is a full-screen moment rather than inline copy.
       `.loading` centres it in the viewport and adds the same subtle shimmer
       bars used by every other loading boundary, so a session check does not
       look like a blank page.
       ========================================================= */
    if (loading) {
        return (
            <div className="loading loading--full" role="status">
                <span className="loading__label">Checking authentication...</span>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return children
}