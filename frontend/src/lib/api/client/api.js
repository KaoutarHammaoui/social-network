const API_URL = "http://localhost:8080";

export function getFullImageUrl(imagePath) {
    if (!imagePath) {
        return "";
    }

    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    return new URL(imagePath, `${API_URL}/`).toString();
}

export async function apiFetch(path,options={}) {
    return fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
    });
}