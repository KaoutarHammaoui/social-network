import "server-only";
import { cookies } from "next/headers";

const API_URL = "http://localhost:8080";

export async function apiFetch(path,options={}) {
    const cookie = await cookies();
    console.log("coooooooooooookie===================================="+cookie.toString());
    
    
    return fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            ...options.headers,
            Cookie:cookie.toString(),
        },
        cache:"no-store",
    });
}