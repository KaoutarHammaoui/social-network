import Link from "next/link";
import GroupSearch from "./GroupsSearch";

export default function GroupsSidebar({ onCreateGroup }) {
    return (
        <aside className="sidebar-card groups-sidebar">
            <h2 className="sidebar-title">Groups</h2>

            <GroupSearch />

            <button className="groups-primary-btn" onClick={onCreateGroup}>
                Create Group
            </button>

            <h3 className="groups-sidebar-subtitle">Discover</h3>

            <nav className="groups-nav">
                <Link className="group-nav-link" href="/groups">
                    All Groups
                </Link>

                <Link className="group-nav-link" href="/groups?mine=true">
                    My Groups
                </Link>
            </nav>
        </aside>
    );
}