"use client";

import { createGroup } from "@/lib/api/client/groups";
import { useState } from "react";
import {useRouter} from "next/navigation";

export default function CreateGroupForm({ onCancel }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [error,setError] = useState("")
    const router = useRouter() 

    async function handleSubmit(e) {
        e.preventDefault();

        const response = await createGroup(title, description)
        const result = await response.json()

        if (!response.ok) {
            setError(result.error || "Failed to create group.")
            return
        }

        onCancel()
        router.refresh()
    }

    return (
        <form onSubmit={handleSubmit}>
            <div>
                <label htmlFor="title">Title</label>

                <input
                    type="text"
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
            </div>

            <div>
                <label htmlFor="description">Description</label>

                <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
            </div>
            {error && <p>{error}</p>}
            <button type="submit">Create Group</button>
            <button type="button" onClick={onCancel}>
                Cancel
            </button>
        </form>
    );
}