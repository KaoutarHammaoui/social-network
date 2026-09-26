import GroupHeader from "@/components/groups/GroupHeader";
import GroupContent from "@/components/groups/GroupDetailsContent";
import { getGroupDetails } from "@/lib/api/server/groups"
import { notFound, redirect } from "next/navigation"

export default async function GroupPage({ params }) {
    const { id } = await params
    const groupId = Number(id);

    if (!Number.isInteger(groupId) || groupId <= 0) {
        notFound();
    }

    const response = await getGroupDetails(id)

    if (response.status === 404) {
        notFound()
    }
    if (response.status === 403) {
        redirect("/groups")
    }

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        const errMessage = error.error || `${response.status}: unable to fetch group`
        throw new Error(errMessage)

    }

    const group = await response.json();

    return (
        <>
            <GroupHeader group={group} />
            <GroupContent groupId={group.id} />
        </>
    )
}