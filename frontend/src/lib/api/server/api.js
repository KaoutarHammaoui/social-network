import "server-only";
import { cookies } from "next/headers";

const API_URL = process.env.INTERNAL_API_URL || "http://localhost:8080";

export async function apiFetch(path,options={}) {
    const cookieStore = await cookies();  
    
    return fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            ...options.headers,
            Cookie:cookieStore.toString(),
        },
        cache:"no-store",
    });
}