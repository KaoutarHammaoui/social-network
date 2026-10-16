import { getCurrentUser } from "@/lib/api/server/auth";
import {redirect } from "next/navigation";


export default async function AuthLayout({ children }) {
    const response = await getCurrentUser();
    if (response.ok) {
        redirect("/");
    }
    return (
            <main className="auth-shell">
            {children}
            </main>
    );
}
