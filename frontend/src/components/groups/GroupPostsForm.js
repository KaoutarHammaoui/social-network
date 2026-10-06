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
        <form className="groups-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label className="form-label" htmlFor="group-post-title">Title</label>
                <input
                    className="form-input"
                    type="text"
                    id="group-post-title"
                    name="title"
                    placeholder="Post title"
                    maxLength={64}
                    required
                />
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="group-post-content">Content</label>
                <textarea
                    className="form-textarea"
                    id="group-post-content"
                    name="content"
                    placeholder="What's on your mind?"
                    maxLength={3000}
                />
            </div>

            <input
                className="group-file-input"
                type="file"
                name="myImage"
                accept="image/*"
            />

            {serverError && (
                <div className="error-form" role="alert">{serverError}</div>
            )}

            <div className="form-actions">
                <button
                    className="groups-secondary-btn"
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>

                <button className="groups-primary-btn" type="submit" disabled={loading}>
                    {loading ? "Creating post..." : "Create Post"}
                </button>
            </div>
        </form>
    );
}
