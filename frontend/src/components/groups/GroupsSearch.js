"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { removeWhiteSpace } from "@/lib/utils/helpers";

export default function GroupSearch() {
    const [search, setSearch] = useState("");
    const router = useRouter()
    

    function handleSubmit(e) {
        e.preventDefault();

        const value = removeWhiteSpace(search);

        if (!value) {
            router.push("/groups");
            return;
        }

        router.push(`/groups?search=${encodeURIComponent(value)}`);
    }

    return (
        <form className="groups-search-form" onSubmit={handleSubmit}>
            <input
                className="groups-search-input"
                type="text"
                placeholder="Search groups..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />

            <button className="groups-secondary-btn" type="submit">
                Search
            </button>
        </form>
    );
}

