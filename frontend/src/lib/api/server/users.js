import { apiFetch } from "./api";

export async function getProfile(userId) {
    return apiFetch(`/api/users/${userId}`)
}

export async function getGroups(search = "", mine = false) {
    const params = new URLSearchParams();

    if (search) {
        params.set("search", search);
    }

    if (mine) {
        params.set("mine", "true");
    }

    const query = params.toString();

    return apiFetch(
        query ? `/api/groups?${query}` : `/api/groups`
    );
}