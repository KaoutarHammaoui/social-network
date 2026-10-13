import { handleUnauthorized } from '../../utils/auth-events';
    
function getApiUrl() {
    if (typeof window !== "undefined") {
        return `http://${window.location.hostname}:8080`;
    }

    return "http://localhost:8080";
}

export function getFullImageUrl(imagePath) {
    if (!imagePath) {
        return "";
    }

    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    const path = imagePath.replace(/^\/+/, "");

    return `/media/${path}`;
}

export async function apiFetch(path, options = {}) {
    const response = await fetch(`${getApiUrl()}${path}`, {
        ...options,
        credentials: "include",
    });
    
    if (response.status===401) {
        handleUnauthorized();
    }
    return response;
}