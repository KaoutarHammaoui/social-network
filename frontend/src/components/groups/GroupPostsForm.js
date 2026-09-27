"use client";

import { useState } from "react";
import { createGroupPost } from "@/lib/api/client/groups";

export default function CreateGroupPost({ groupId, onCancel, onCreated }) {
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault()

        setServerError("")

        const form = event.currentTarget
        const formData = new FormData(form);

        setLoading(true);

        try {
            const response = await createGroupPost(groupId, formData);
            const result = await response.json();

            if (!response.ok) {
                setServerError(
                    result.error || "Failed to create post."
                )
                return
            }

            onCreated()
            form.reset()

        } catch (error) {
            console.error(error);
            setServerError("Unable to connect to the server.")

        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                name="title"
                placeholder="Post title"
                required
            />

            <textarea
                name="content"
                placeholder="What's on your mind?"
                required
            />

            <input
                type="file"
                name="myImage"
                accept="image/*"
            />

            {serverError && (
                <p>{serverError}</p>
            )}

            <button
                type="button"
                onClick={onCancel}
                disabled={loading}
            >
                Cancel
            </button>

            <button type="submit" disabled={loading}>
                {loading ? "Creating post..." : "Create Post"}
            </button>
        </form>
    );
}
