"use client";

import { useState } from "react";
import { createGroupPost } from "@/lib/api/client/groups";

export default function CreateGroupPost({ groupId, onCreated }) {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [image, setImage] = useState(null);

    async function handleSubmit(e) {
        e.preventDefault();

        const formData = new FormData();

        formData.append("title", title);
        formData.append("content", content);

        if (image) {
            formData.append("MyImage", image);
        }

        const response = await createGroupPost(groupId, formData)
        if (response.ok) {
            onCreated()
            setTitle("");
            setContent("");
            setImage(null);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Post title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
                placeholder="What's on your mind?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
            />

            <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files[0])}
            />

            <button type="submit">
                Create Post
            </button>
        </form>
    );
}