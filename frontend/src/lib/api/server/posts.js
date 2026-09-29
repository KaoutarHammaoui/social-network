'use server';

import { apiFetch } from "./api";

export default async function FetchPostsFeed(
    limit,
    cursorCreatedAt = "",
    cursorId = 0
) {
    let url = `/api/posts?limit=${limit}`;

    if (cursorCreatedAt !== "") {
        url += `&cursorCreatedAt=${encodeURIComponent(cursorCreatedAt)}&cursorId=${cursorId}`;
    }

    const res = await apiFetch(url, {
        method: "GET"
    });

    return await res.json();
}