import GroupsPageContent from "@/components/groups/GroupsPageContent";
import { getGroups } from "@/lib/api/server/users";
import Link from "next/link";
import { createGroupsUrl } from "@/lib/utils/formatDate";


export default async function GroupsPage({ searchParams }) {
    const params = await searchParams

    const search = params.search || ""
    const mine = params.mine === "true"
    const page = Number(params.page) || 1

    const nextURL = createGroupsUrl(search, mine, page + 1)
    const prevURL = createGroupsUrl(search, mine, page - 1)

    try {
        const response = await getGroups(search, mine, page)

        if (!response.ok) {
            console.error(`Failed to fetch groups. Status: ${response.status}`);
            console.log(response);

            return (
                <main className="groups-page">
                    <p>Unable to load groups (Error {response.status}).</p>
                </main>
            );
        }

        const groups = await response.json()
        const hasPrev = page > 1
        const hasNext = groups.length > 10
        const displayedGroups = groups.slice(0, 10)

        return (
            <main>
                <GroupsPageContent
                    groups={displayedGroups}
                    search={search}
                />
                {hasPrev && (
                    <Link
                        href={prevURL}
                    >
                        ← Previous
                    </Link>
                )}
                <p>PAGE {page}</p>
                {hasNext && (
                    <Link
                        href={nextURL}
                    >
                        Next →
                    </Link>
                )}
            </main>
        )

    } catch (error) {
        console.error("groupsList Error:", error);
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";

        return (
            <main className="groups-page">
                <p>Error: {errorMessage}</p>
            </main>
        );
    }
}


//           Request
//              │
//      ┌───────┴───────┐
//      │               │
//   Loading          Response
//      │               │
//      ▼         ┌─────┴─────┐
// loading.js     │           │
//              success      error
//                 │           │
//                 ▼           ▼
//              page.js     error.js