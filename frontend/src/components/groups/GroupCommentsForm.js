"use client";

import { useState } from "react";
import { createGroupComment } from "@/lib/api/client/groups";

export default function CreateGroupComment({ groupId, postId, onCreated }) {
    const [serverError, setServerError] = useState("")
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        setServerError("")
        const form = event.currentTarget
        const formData = new FormData(form)

        setLoading(true)
        try {
            const response = await createGroupComment(groupId, postId, formData)
            const result = await response.json()
            if (!response.ok) {
                setServerError(result.error || "failed to create comment.")
                return
            }
            
            onCreated()
            form.reset()

        } catch (error) {
            setServerError("Unable to connect to the server.")
        } finally {
            setLoading(false);
        }

    }

    return (
        <form className="groups-form" onSubmit={handleSubmit}>
            <textarea
                className="form-textarea"
                type="text"
                name="content"
                placeholder="Write a comment..."
                maxLength={1000}
            />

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
                <button className="groups-primary-btn" type="submit" disabled={loading}>
                    {loading ? "Creating Comment..." : "Create Comment"}
                </button>
            </div>
        </form>
    )
}