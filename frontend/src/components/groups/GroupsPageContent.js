"use client";

import { useState } from "react";

import GroupsSidebar from "./GroupsSidebar";
import GroupsList from "./GroupsList";
import CreateGroupForm from "./CreateGroupForm";

export default function GroupsPageContent({ groups, search }) {
    const [showCreateForm, setShowCreateForm] = useState(false);

    return (
        <main className="groups-page">
            <GroupsSidebar
                onCreateGroup={() => setShowCreateForm(true)}
            />

            {showCreateForm && (
                <div className="modal-overlay">
                    <div className="modal">
                        <CreateGroupForm
                            onCancel={() => setShowCreateForm(false)}
                        />
                    </div>
                </div>
            )}

            {groups.length === 0 ? (
                <p>
                    {search
                        ? `No results for "${search}".`
                        : "No groups yet."}
                </p>
            ) : (
                <GroupsList groups={groups} />
            )}
        </main>
    );
}