"use client";

import { useState } from "react";

export default function Search({ onSearch }) {
    const [search, setSearch] = useState("");

    function handleSubmit(e) {
        e.preventDefault()

        const value = search.trim()

        onSearch(value)
    }

    /* =========================================================
       PEOPLE SEARCH - PRESENTATION ONLY
       ---------------------------------------------------------
       NOT CHANGED: the `search` state, `handleSubmit`, the `onSearch(value)`
           call, the controlled `value` / `onChange` pair, and `type="submit"`.

       WHAT CHANGED
       `.search-form` on the existing <form> plus `btn btn--secondary` on the
       submit button - the same treatment as the group search, so the two
       search controls in the app are identical. Secondary (not primary)
       weight, because in a member list or an invite panel the user's real goal
       is selecting a person, not typing a query.
       ========================================================= */
    return (
        <form className="search-form" onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Search users..."
                aria-label="Search users"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <button className="btn btn--secondary" type="submit">
                Search
            </button>
        </form>
    );
}
