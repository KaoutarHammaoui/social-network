"use client";

import { useState } from "react";
import { createGroupComment } from "@/lib/api/client/groups";

export default function CreateGroupComment({ groupId, postId, onCreated }) {
    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()

        setServerError("");
        const form = event.currentTarget
        const formData = new FormData(form)

        setLoading(true);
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

    /* =========================================================
       COMMENT COMPOSER
       ---------------------------------------------------------
       PRESENTATION ONLY. `handleSubmit`, `createGroupComment`, the FormData
       read, the `response.ok` branch, `onCreated()`, `form.reset()`, all state,
       `type="submit"`, `disabled={loading}` and every `name` / `placeholder` /
       `accept` / `required` attribute are unchanged. The invalid `type="text"`
       on the <textarea> was left exactly as it is - browsers ignore it, and
           removing it is not a styling concern.

       WHAT CHANGED
       1. `.comment-form` on the <form>. The composer now reads as a recessed
          writing area that belongs to the comment thread above it, instead of
          two loose controls floating under the comments.
       2. A new `.comment-form__row` groups the file picker and the submit
          button so they sit on one line with the button pushed to the trailing
          edge - a familiar composer arrangement that keeps the primary action
          predictable.
       3. `.comment-form__file` on the file input (shared with the create-post
          form, so the app has exactly one file-picker treatment).
       4. `.form__error` on the server-error paragraph.
       5. `.btn .btn--primary .btn--sm` on the submit button.
       ========================================================= */
    return (
        <form className="comment-form" onSubmit={handleSubmit}>
            <textarea
                type="text"
                name="content"
                placeholder="Write a comment..."
                required
            />

            <div className="comment-form__row">
                <input
                    className="comment-form__file"
                    type="file"
                    name="myImage"
                    accept="image/*"
                />

                {serverError && (
                    <p className="form__error">{serverError}</p>
                )}

                <button className="btn btn--primary btn--sm" type="submit" disabled={loading}>
                    {loading ? "Creating Comment..." : "Create Comment"}
                </button>
            </div>
        </form>
    )
}
