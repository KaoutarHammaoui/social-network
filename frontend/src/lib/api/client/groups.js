import { apiFetch } from "./api";

export async function createGroup(title, description) {
    return apiFetch("/api/groups", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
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

export async function getGroupMembers(groupId, search = "", page = 1) {
    const params = new URLSearchParams({
        page: String(page),
    });

    if (search) {
        params.set("search", search);
    }

    return apiFetch(`/api/groups/${groupId}/members?${params.toString()}`);
}

export async function getGroupPosts(groupId) {
    return apiFetch(`/api/groups/${groupId}/posts`)
}