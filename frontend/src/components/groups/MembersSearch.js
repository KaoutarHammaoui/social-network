"use client";

import { useState } from "react";

export default function MemberSearch({ onSearch }) {
    const [search, setSearch] = useState("");

    function handleSubmit(e) {
        e.preventDefault()

        const value = search.trim()

        onSearch(value)
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Search members..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">
                Search
            </button>
        </form>
    );
}