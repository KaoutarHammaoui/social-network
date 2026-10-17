'use server';

import { apiFetch } from "./api";



export default async function FetchPostsFeed(limit, cursorCreatedAt = "", cursorId = 0) {
    let url = `/api/posts?limit=${limit}`;

    if (cursorCreatedAt !== "") {
        url += `&cursorCreatedAt=${cursorCreatedAt}&cursorId=${cursorId}`;
    }
    const res = await apiFetch(url, {
        method: "GET"
    });

    return await res.json();
}
export async function FetchPostsByCurrentUser(userId, limit, cursorCreatedAt = "", cursorId = 0) {
    let url = `/api/posts/user/${userId}?limit=${limit}`;
    if (cursorCreatedAt !== "") {
        url += `&cursorCreatedAt=${cursorCreatedAt}&cursorId=${cursorId}`;
    }
    const res = await apiFetch(url, {
        method: "GET"
    });
    return await res.json();
}

export async function FetchPostsByAccount(userId, limit, cursorCreatedAt = "", cursorId = 0) {
    let url = `/api/posts/account/${userId}?limit=${limit}`;
    if (cursorCreatedAt !== "") {
        url += `&cursorCreatedAt=${cursorCreatedAt}&cursorId=${cursorId}`;
    }
    const res = await apiFetch(url, {
        method: "GET"
    });
    return await res.json();
}

export async function FetchCommentsPost(limit, cursorCreatedAt = "", cursorId = 0, id) {
    let url = `/api/post/${id}/comments?limit=${limit}`;

    if (cursorCreatedAt !== "") {
        url += `&cursorCreatedAt=${cursorCreatedAt}&cursorId=${cursorId}`;
    }
    const res = await apiFetch(url, {
        method: "GET"
    });

    return await res.json();
}

export async function FetchCountCommentsByPost(postId) {
    let url = `/api/comments/length/${postId}`
    let res = await apiFetch(url, {
        method: "GET"
    })
    return await res.json()
}

export async function FetchFollowersByCurrentUser(idUser, value, page = 1) {
    const params = new URLSearchParams({ page: String(page) });
    if (value) {
        params.set("q", value);
    }

    let url = `/api/users/${idUser}/followers?${params.toString()}`
    let res = await apiFetch(url, {
        method: "GET"
    })
    return await res.json()
}


