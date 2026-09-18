import "server-only";
import { cookies } from "next/headers";

const API_URL = "http://localhost:8080";

export async function getProfile(userId) {
    const cookie = await cookies();
    return fetch(`${API_URL}/api/users/${userId}`, {
        headers: {
            Cookie: cookie.toString(),
        },
        cache:"no-store",
    });
}