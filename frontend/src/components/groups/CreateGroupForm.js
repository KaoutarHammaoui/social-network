"use client";

import { apiFetch } from "@/lib/api/client/api";
import { useState } from "react";

export default function CreateGroupForm({ onCancel }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();
        
        const response = await apiFetch("/api/groups",{
            method: "POST",
            headers:{
                "Content-Type" : "application/json",
            },
            body: JSON.stringify({
                title,
                description
            })
        })

        console.log("-----------",response.ok);
        console.log(response.status);
        console.log(response);
        
        
        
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

            <button type="submit">Create Group</button>
            <button type="button" onClick={onCancel}>
                Cancel
            </button>
        </form>
    );
}