import { apiFetch } from "./api";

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

