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
            
            form.reset()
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

    return (
        <form className="groups-form" onSubmit={handleSubmit}>
            <div className="form-group">
                <label className="form-label" htmlFor="title">Title</label>
                <input
                    className="form-input"
                    type="text"
                    id="title"
                    name="title"
                    maxLength={64}
                    required
                />
            </div>

            <div className="form-group">
                <label className="form-label" htmlFor="description">Description</label>
                <textarea
                    className="form-textarea"
                    id="description"
                    name="description"
                    maxLength={200}
                />
            </div>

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
                    {loading ? "Creating group..." : "Create Group"}
                </button>
            </div>
        </form>
    )
}
