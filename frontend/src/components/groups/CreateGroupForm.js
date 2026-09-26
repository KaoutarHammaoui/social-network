"use client";

import { createGroup } from "@/lib/api/client/groups";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateGroupForm({ onCancel, onCreated }) {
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

    return (
        <form onSubmit={handleSubmit}>
            <div>
                <label htmlFor="title">Title</label>
                <input
                    type="text"
                    id="title"
                    name="title"
                    required
                />
            </div>

            <div>
                <label htmlFor="description">Description</label>
                <textarea
                    id="description"
                    name="description"
                />
            </div>

            {serverError && (
                <p>{serverError}</p>
            )}

            <button type="submit" disabled={loading}>
                {loading ? "Creating group..." : "Create Group"}
            </button>

            <button
                type="button"
                onClick={onCancel}
                disabled={loading}
            >
                Cancel
            </button>
        </form>
    )
}

