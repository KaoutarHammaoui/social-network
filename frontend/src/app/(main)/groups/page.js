import GroupsPageContent from "@/components/groups/GroupsPageContent";
import { getGroups } from "@/lib/api/server/users";

export default async function GroupsPage({ searchParams }) {
    const params = await searchParams

    const search = params.search || ""
    const mine = params.mine === "true"

    try {
        const response = await getGroups(search, mine)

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

        return (
            <GroupsPageContent
                groups={groups}
                search={search}
            />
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