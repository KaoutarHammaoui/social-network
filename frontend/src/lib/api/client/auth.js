import { apiFetch } from "./api";

export async function getCurrentUser() {
    return apiFetch("/api/auth/me",);
}