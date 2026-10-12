import { handleUnauthorized } from '../../utils/auth-events';

const API_URL = typeof window !== "undefined"
    ? `http://${window.location.hostname}:8080`
    :`http://localhost:8080`;

export function getFullImageUrl(imagePath) {
    if (!imagePath) {
        return "";
    }

    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    return new URL(imagePath, `${API_URL}/`).toString();
}

export async function apiFetch(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
    });
    
    if (response.status===401) {
        handleUnauthorized();
    }
    return response;
}