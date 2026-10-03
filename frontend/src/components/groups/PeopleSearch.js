"use client";

import { useState } from "react";

export default function Search({ onSearch }) {
    const [search, setSearch] = useState("");

    function handleSubmit(e) {
        e.preventDefault();

        const value = search.trim();

        onSearch(value);
    }

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">
                Search
            </button>
        </form>
    );
}
