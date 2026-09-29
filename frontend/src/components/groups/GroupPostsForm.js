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

    /* =========================================================
       CREATE POST FORM (inside the "Create Post" modal)
       ---------------------------------------------------------
       PRESENTATION ONLY. `handleSubmit`, `createGroupPost`, the FormData read,
       the `response.ok` branch, `onCreated()`, `form.reset()`, all state, both
       `onClick`s, all `disabled={loading}` attributes, and every `name` /
       `placeholder` / `accept` / `required` attribute are unchanged. The form
       has NO <label> elements, and none were added: introducing labels would
       mean adding `id`s and deciding the accessible name of each control, which
       is an accessibility/behaviour change rather than a visual one. The
       placeholders below carry the same information they always did.

       WHAT CHANGED
       1. `.form` on the <form> for consistent spacing between the three
          controls.
       2. Each control gained `.post-form__control`, which lets the title input
          and the body textarea sit in the same rhythm while keeping their
          correct heights (a single-line title vs. a multi-line body).
       3. The file input became `.comment-form__file` so its width matches the
          same control used in the comment composer - this is the only file
          picker in the app, so consistency matters.
       4. `.form__error` on the server-error paragraph.
       5. `.form__actions` on a new wrapper around the two existing buttons;
          Cancel is neutral secondary, "Create Post" is the filled primary.
       ========================================================= */
    return (
        <form className="form" onSubmit={handleSubmit}>
            <input
                className="post-form__control"
                type="text"
                name="title"
                placeholder="Post title"
                required
            />

            <textarea
                className="post-form__control"
                name="content"
                placeholder="What's on your mind?"
                required
            />

            <input
                className="comment-form__file"
                type="file"
                name="myImage"
                accept="image/*"
            />

            {serverError && (
                <p className="form__error">{serverError}</p>
            )}

            <div className="form__actions">
                <button
                    className="btn btn--secondary"
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>

                <button className="btn btn--primary" type="submit" disabled={loading}>
                    {loading ? "Creating post..." : "Create Post"}
                </button>
            </div>
        </form>
    )
}
