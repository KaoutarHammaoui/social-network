import { removeWhiteSpace } from "@/lib/utils/helpers";
import { apiFetch } from "./api";

export async function getProfile(userId) {
    return apiFetch(`/api/users/${userId}`);
}

export async function registerRequest(loginData) {
    return apiFetch("/api/auth/register", {
                method: "POST",
                body: loginData,
            })
}

export async function loginRequest(loginData) {
    return apiFetch("/api/auth/login", {
                method: "POST",
                body: loginData,
            })
}
export async function logoutRequest() {
    return apiFetch(
                "/api/auth/logout",
                {method: "POST"}
            );
}
export async function followUser(userId) {
    return apiFetch(
        `/api/users/${userId}/follow`,
        { method: "POST" }
    );
}

export async function unfollowUser(userId) {
    return apiFetch(
        `/api/users/${userId}/follow`,
        { method: "DELETE" }
    );
}

export async function acceptFollowRequest(userId) {
    return apiFetch(
        `/api/users/${userId}/follow-request/accept`,
        { method: "POST" }
    );
}

export async function declineFollowRequest(userId) {
    return apiFetch(
        `/api/users/${userId}/follow-request/decline`,
        { method: "POST" }
    );
}

export async function cancelFollowRequest(userId) {
    return apiFetch(
        `/api/users/${userId}/follow-request`,
        { method: "Delete" }
    );
}

export async function editProfile(formData) {
    return apiFetch(
        `/api/users/me`,
        {
            method: "PATCH",
            body:formData,
        }
    )
}

export async function searchUsers(query="", page=1, signal) {
    const params = new URLSearchParams();
    const q = removeWhiteSpace(query);
    if (q) {
        params.set("q", q);
    }

    params.set("page",page)
    
    return apiFetch(`/api/users/search?${params.toString()}`, {
        signal,
    })
}


export async function searchFollowList(userId,type, query="", page=1, signal) {
    const params = new URLSearchParams();
    const q = removeWhiteSpace(query);

    if (q) {
        params.set("q", q);
    }

    params.set("page", page);
    
    return apiFetch(`/api/users/${userId}/${type}?${params.toString()}`, {
        signal,
    })
}