"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function GroupSearch() {
    const [search, setSearch] = useState("");
    const router = useRouter()


    function handleSubmit(e) {
        e.preventDefault();

        console.log(search);
                const value = search.trim();

        if (!value) {
            router.push("/groups");
            return;
        }

        router.push(`/groups?search=${encodeURIComponent(value)}`);
    }

    /* =========================================================
       GROUP SEARCH - PRESENTATION ONLY
       ---------------------------------------------------------
       NOT CHANGED: the `search` state, `handleSubmit`, the trim, the empty
       check, both `router.push` URLs and the `encodeURIComponent` call, the
       controlled `value` / `onChange` pair, and the `type="submit"`.

       WHAT CHANGED
       1. `className="search-form"` on the existing <form> so the input and the
          button sit on one line as a single control, sharing one visual
          rhythm instead of looking like two unrelated fields.
       2. The submit button gets `btn btn--secondary` - a neutral outlined
          button. It must NOT be primary here: the sidebar's primary action is
          "Create Group", and only one control per view should carry primary
          weight.
       ========================================================= */
    return (
        <form className="search-form" onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Search groups..."
                aria-label="Search groups"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <button className="btn btn--secondary" type="submit">
                Search
            </button>
        </form>
    );
}
