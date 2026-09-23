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

export async function createGroup(title,description) {
    return apiFetch("/api/groups",{
            method: "POST",
            headers:{
                "Content-Type" : "application/json",
            },
            body: JSON.stringify({
                title,
                description
            })
        })
}

export async function requestToJoin(groupId) {
    return apiFetch(`/api/groups/${groupId}/requests`, {
        method: "POST",
    });
}