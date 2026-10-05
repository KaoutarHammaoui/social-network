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
        <form className="groups-search-form" onSubmit={handleSubmit}>
            <input
                className="groups-search-input"
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <button className="groups-secondary-btn" type="submit">
                Search
            </button>
        </form>
    );
}
