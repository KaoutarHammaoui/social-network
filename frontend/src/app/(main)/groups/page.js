import GroupsPageContent from "@/components/groups/GroupsPageContent";
import { getGroups } from "@/lib/api/server/groups";
import Link from "next/link";
import { createGroupsUrl } from "@/lib/utils/helpers";

export default async function GroupsPage({ searchParams }) {
    const params = await searchParams

    const search = params.search || ""
    const mine = params.mine === "true"
    const page = Number(params.page) || 1

    const nextURL = createGroupsUrl(search, mine, page + 1)
    const prevURL = createGroupsUrl(search, mine, page - 1)

    let response
    let errorMessage = ""

    try {
        response = await getGroups(search, mine, page)
    } catch (error) {
        console.error("groupsList Error:", error)
        errorMessage = error instanceof Error
            ? error.message
            : "An unexpected error occurred."
    }

    if (errorMessage) {
        return (
            <main className="groups-error-state">
                <p>Error: {errorMessage}</p>
            </main>
        )
    }

    if (!response.ok) {
        console.error(`Failed to fetch groups. Status: ${response.status}`)

        return (
            <main className="groups-error-state">
                <p>Unable to load groups (Error {response.status}).</p>
            </main>
        )
    }

    const groups = await response.json()

    const hasPrev = page > 1
    const hasNext = groups.length > 10
    const displayedGroups = groups.slice(0, 10)

    return (
        <main className="groups-list-page">
            <GroupsPageContent
                groups={displayedGroups}
                search={search}
            />

            <div className="groups-pagination">
                {hasPrev ? (
                    <Link href={prevURL} className="group-page-btn">
                        ← Previous
                    </Link>
                ) : (
                    <span className="group-page-btn" aria-disabled="true">
                        ← Previous
                    </span>
                )}

                <p className="pagination-page">Page {page}</p>

                {hasNext ? (
                    <Link href={nextURL} className="group-page-btn">
                        Next →
                    </Link>
                ) : (
                    <span className="group-page-btn" aria-disabled="true">
                        Next →
                    </span>
                )}
            </div>
        </main>
    );
}