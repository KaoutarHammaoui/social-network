"use client";

import { createGroup } from "@/lib/api/client/groups";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateGroupForm({ onCancel }) {
    const router = useRouter()

    const [serverError, setServerError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        setServerError("");

        const form = event.currentTarget;
        const formData = new FormData(form);

        setLoading(true);

        try {
            const title = formData.get("title");
            const description = formData.get("description");

            const response = await createGroup(title, description);
            const result = await response.json();

            if (!response.ok) {
                setServerError(
                    result.error || "Failed to create group."
                );
                return;
            }

            onCancel();
            router.push("/groups")

        } catch (error) {
            console.error(error)
            setServerError(
                "Unable to connect to the server."
            )

        } finally {
            setLoading(false);
        }
    }

    /* =========================================================
       CREATE GROUP FORM (inside the "Create Group" modal)
       ---------------------------------------------------------
       PRESENTATION ONLY. `handleSubmit`, `createGroup`, the `formData.get(...)`
       reads, the `response.ok` branch, `onCancel()`, `router.push("/groups")`,
       all state, `type="submit"`, both `disabled={loading}` attributes, the
       field `name` / `id` / `htmlFor` / `required` attributes and the SUBMIT /
       CANCEL ORDER are all unchanged.

       WHAT CHANGED
       1. `.form` on the <form> for consistent vertical rhythm.
       2. `.field` on each field wrapper plus `.field__label` on the labels.
       3. `.form__error` on the server-error paragraph - a contained banner.
       4. `.form__actions` on a new wrapper around the two buttons, and the
          buttons follow the hierarchy: "Create Group" is the primary action
          (and is already first in the DOM, so the visual and reading order
          match) and "Cancel" is a ghost/tertiary button.
       ========================================================= */
    return (
        <form className="form" onSubmit={handleSubmit}>
            <div className="field">
                <label className="field__label" htmlFor="title">Title</label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    required
                />
            </div>

            <div className="field">
                <label className="field__label" htmlFor="description">Description</label>
                <textarea
                    id="description"
                    name="description"
                />
            </div>

            {serverError && (
                <p className="form__error">{serverError}</p>
            )}

            <div className="form__actions">
                <button className="btn btn--primary" type="submit" disabled={loading}>
                    {loading ? "Creating group..." : "Create Group"}
                </button>

                <button
                    className="btn btn--secondary"
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>
            </div>
        </form>
    )
}
