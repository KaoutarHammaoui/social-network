"use client";
import { createContext, useContext, useState, useEffect} from 'react';
import { getCurrentUser } from '@/lib/api/client/auth';

import { chatSocket } from '@/lib/api/client/websocket';
import { logoutRequest } from '@/lib/api/client/users';
import { setUnauthorizedHandler } from '@/lib/utils/auth-events';
import { useRouter } from 'next/navigation';

const AuthContext = createContext(null);

export function AuthProvider({children}) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const router = useRouter();

    useEffect(() => {
        async function loadUser() {
            try {
                const response = await getCurrentUser();

                if (!response.ok) {
                    setUser(null);
                    return;
                }

                const data = await response.json();
                setUser(data.user);
                chatSocket.connect();
                

            } catch (error) {
                console.error(error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        loadUser();
        return () => {
            chatSocket.disconnect()
        }
    }, []);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            setUser(null);
            router.replace("/login");
        })
    },[router])

    async function logout() {
        try {
            const response = await logoutRequest();

            if (!response.ok) {
                console.error("Logout failed");
                return;
            }
            setUser(null);
            chatSocket.disconnect();
            
        } catch (error) {
            console.error("Logout failed:", error);
        }
    }

    return (
        <AuthContext.Provider value={{ user, loading, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext);
}