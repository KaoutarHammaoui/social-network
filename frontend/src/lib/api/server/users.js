import { apiFetch } from "./api";

export async function getProfile(userId) {
    return apiFetch(`/api/users/${userId}`)
}

export async function getGroups() {
    return apiFetch(`/api/groups`)
}