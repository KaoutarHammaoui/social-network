import Link from "next/link";
import GroupSearch from "./GroupsSearch";

export default function GroupsSidebar({ onCreateGroup }) {
    return (
        <aside>
            <h2>Groups</h2>

            <GroupSearch />

            <button onClick={onCreateGroup}>
                Create Group
            </button>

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