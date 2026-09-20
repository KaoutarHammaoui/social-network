import Link from "next/link";
import GroupSearch from "./searchForm";

export default function GroupsSidebar() {
    return (
        <aside>
            <h2>Groups</h2>

            <GroupSearch />

            <h3>Discover</h3>

            <nav>
                <Link href="/groups">
                    All Groups
                </Link>

                <Link href="/groups?mine=true">
                    My Groups
                </Link>
            </nav>
        </aside>
    );
}