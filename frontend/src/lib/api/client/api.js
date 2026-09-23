const API_URL = "http://localhost:8080";

export async function apiFetch(path,options={}) {
    return fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
    });
}