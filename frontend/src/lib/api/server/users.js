import { apiFetch } from "./api";

export async function getProfile(userId) {
    return apiFetch(`/api/users/${userId}`)
}

export async function getGroups(search = "", mine = false, page = 1) {
    const params = new URLSearchParams();
    
    params.set("page", page)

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