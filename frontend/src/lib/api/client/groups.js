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

export async function acceptGroupInvitation(invitationId) {
    return apiFetch(`/api/groups/invitations/${invitationId}/accept`, {
        method: "POST",
    });
}

export async function declineGroupInvitation(invitationId) {
    return apiFetch(`/api/groups/invitations/${invitationId}/refuse`, {
        method: "POST",
    });
}

export async function acceptGroupJoinRequest(groupId, requestId) {
    return apiFetch(`/api/groups/${groupId}/requests/${requestId}/accept`, {
        method: "POST",
    });
}

export async function declineGroupJoinRequest(groupId, requestId) {
    return apiFetch(`/api/groups/${groupId}/requests/${requestId}/refuse`, {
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

export async function getGroupNonMembers(groupId, search = "", page = 1) {
    const params = new URLSearchParams({
        page: String(page),
    });

    if (search) {
        params.set("search", search);
    }

    return apiFetch(`/api/groups/${groupId}/non-members?${params.toString()}`);
}

export async function inviteUser(groupId, userId) {
    return apiFetch(`/api/groups/${groupId}/invite`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId }),
    });
}

export async function getGroupPosts(groupId, page = 1) {
    const params = new URLSearchParams({
        page: String(page),
    })
    return apiFetch(`/api/groups/${groupId}/posts?${params}`)
}

export async function createGroupPost(groupId, formData) {
    return apiFetch(`/api/groups/${groupId}/posts`, {
        method: "POST",
        body: formData,
    });
}

export async function createGroupComment(groupId, postId, formData) {
    return apiFetch(`/api/groups/${groupId}/posts/${postId}/comments`, {
        method: "POST",
        body: formData,
    });
}

export async function getGroupComments(groupId, postId, page = 1) {
    const params = new URLSearchParams({
        page: String(page),
    })

    return apiFetch(`/api/groups/${groupId}/posts/${postId}/comments?${params}`)
}

export async function getGroupEvents(groupId, page = 1) {
    const params = new URLSearchParams({
        page: String(page),
    })

    return apiFetch(`/api/groups/${groupId}/events?${params}`)
}

export async function getGroupEvent(groupId, eventId) {
    return apiFetch(`/api/groups/${groupId}/events/${eventId}`)
}

export async function createGroupEvent(groupId, event) {
    return apiFetch(`/api/groups/${groupId}/events`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
    })
}

export async function respondToEvent(groupId, eventId, response) {
    return apiFetch(`/api/groups/${groupId}/events/${eventId}/response`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ response }),
    })
}