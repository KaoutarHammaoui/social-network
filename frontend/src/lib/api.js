const API_URL = "http://localhost:8080";

export async function getCurrentUser() {
    return fetch(`${API_URL}/api/auth/me`, {
        credentials: "include",
    });
}

export async function getProfile(userId) {
    return fetch(`${API_URL}/api/users/${userId}`, {
        credentials: "include",
    });
}