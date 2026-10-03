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

export async function searchUsers(query="", page=1, signal) {
    const params = new URLSearchParams();

    if (query.trim()) {
        params.set("q", query.trim());
    }

    params.set("page",page)
    
    return apiFetch(`/api/users/search?${params.toString()}`, {
        signal,
    })
}

// export async function getFollowers(userId,page=1) {
//     const params = new URLSearchParams();

//     params.set("page", page);
    
//     return apiFetch(`/api/users/${userId}/followers?${params.toString()}`);
// }

export async function searchFollowers(userId, query="", page=1, signal) {
    const params = new URLSearchParams();

    if (query.trim()) {
        params.set("q", query.trim());
    }

    params.set("page", page);
    
    return apiFetch(`/api/users/${userId}/followers?${params.toString()}`, {
        signal,
    })
}

export async function getFollowings(userId,page=1) {
    const params = new URLSearchParams();

    params.set("page", page);
    
    return apiFetch(`/api/users/${userId}/followings?${params.toString()}`);
}



export async function searchFollowings(userId, query="", page=1, signal) {
    const params = new URLSearchParams();

    if (query.trim()) {
        params.set("q", query.trim());
    }

    params.set("page", page);
    
    return apiFetch(`/api/users/${userId}/followings?${params.toString()}`, {
        signal,
    })
}