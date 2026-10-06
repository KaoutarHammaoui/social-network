"use client";

import { useState } from "react";

import GroupsSidebar from "./GroupsSidebar";
import GroupsList from "./GroupsList";
import CreateGroupForm from "./CreateGroupForm";
import Modal from "../Modal";

export default function GroupsPageContent({ groups, search }) {
    const [showCreateForm, setShowCreateForm] = useState(false);

    return (
        <main className="groups-page">
            <GroupsSidebar
                onCreateGroup={() => setShowCreateForm(true)}
            />

            <Modal
                open={showCreateForm}
                onClose={() => setShowCreateForm(false)}
                title="Create Group"
            >
                <CreateGroupForm
                    onCancel={() => setShowCreateForm(false)}
                />
            </Modal>

            {groups.length === 0 ? (
                <p className="group-empty-text">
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