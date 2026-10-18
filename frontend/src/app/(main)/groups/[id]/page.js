import GroupHeader from "@/components/groups/GroupHeader";
import GroupContent from "@/components/groups/GroupDetailsContent";
import { getGroupDetails } from "@/lib/api/server/groups"
import { notFound } from "next/navigation"

export default async function GroupPage({ params }) {
    const { id } = await params

    if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0) {
        notFound()
    }

    const response = await getGroupDetails(id)

    if (response.status === 400 || response.status === 404) {
        notFound()
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        const errMessage = error.error || `${response.status}: unable to fetch group`;
        return (
            <div className="groups-error-state">
                <h2>Something went wrong.</h2>
                <p>{errMessage}</p>
            </div>
        );
    }

    const group = await response.json();

    return (
        <>
            <GroupHeader group={group} />
            <GroupContent groupId={group.id} />
        </>
    )
}