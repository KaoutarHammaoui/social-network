import "server-only";
import { handleUnauthorized } from '../../utils/auth-events';
import { cookies } from "next/headers";

const API_URL = process.env.INTERNAL_API_URL || "http://localhost:8080";

export async function apiFetch(path,options={}) {
    const cookieStore = await cookies();  
    
    const response=await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            ...options.headers,
            Cookie:cookieStore.toString(),
        },
        cache:"no-store",
    });
    if (response.status===401) {
            handleUnauthorized();
        }
    return response;
}