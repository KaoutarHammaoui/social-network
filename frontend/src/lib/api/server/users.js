import { apiFetch } from "./api";

export async function getProfile(userId) {
    return apiFetch(`/api/users/${userId}`)
}

