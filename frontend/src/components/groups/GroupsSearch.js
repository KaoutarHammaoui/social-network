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

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Search groups..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <button type="submit">
                Search
            </button>
        </form>
    );
}

