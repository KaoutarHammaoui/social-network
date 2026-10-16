"use client";
import { createContext, useContext, useState, useEffect} from 'react';
import { getCurrentUser } from '@/lib/api/client/auth';

import { chatSocket } from '@/lib/api/client/websocket';
import { logoutRequest } from '@/lib/api/client/users';
import { setUnauthorizedHandler } from '@/lib/utils/auth-events';
import { useRouter } from 'next/navigation';

const AuthContext = createContext(null);
const SESSION_CHECK_INTERVAL = 30_000;

export function AuthProvider({children}) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const router = useRouter();

    useEffect(() => {
        setUnauthorizedHandler(() => {
            setUser(null);
            chatSocket.disconnect();
        });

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
            setUnauthorizedHandler(null);
        }
    }, []);

    useEffect(() => {
        setUnauthorizedHandler(() => {
            setUser(null);
            router.replace("/login");
        })
    },[router])
  
  useEffect(() => {
        if (!user) return;

        const interval = setInterval(async () => {
            try {
                await getCurrentUser();
            } catch (error) {
                console.error("Session check failed:", error);
            }
        }, SESSION_CHECK_INTERVAL);

        return () => clearInterval(interval);
    }, [user]);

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