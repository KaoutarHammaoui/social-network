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

    /* =========================================================
       GROUP DETAIL PAGE
       ---------------------------------------------------------
       PRESENTATION ONLY. The id parsing, the `notFound()` / `redirect()` calls,
       the status checks, the thrown `Error`, the `getGroupDetails` call and
       both component props (`group={group}` and `groupId={group.id}`) are all
       unchanged.

       WHAT CHANGED
       A single `<div className="page">` now wraps the two components instead of
       a bare fragment. Without it, the header card and the detail grid were
       two unrelated siblings in the layout's <main> with no shared container,
       so nothing connected them vertically and the sticky sidebar inside
       `.group-detail` had no page-level rhythm to sit in. The wrapper is
       presentational only - it has no props, no handlers and no conditions.
       ========================================================= */
    return (
        <div className="page group-page">
            <GroupHeader group={group} />
            <GroupContent groupId={group.id} />
        </div>
    )
}
