import GroupsSidebar from "@/components/groups/GroupsSidebar";
import GroupsList from "@/components/groups/GroupsList";
import { getGroups } from "@/lib/api/server/users";

export default async function GroupsPage({ searchParams }) {
    const params = await searchParams
    const search = params.search || ""
    const mine = params.mine === "true"

    try {
        const response = await getGroups(search , mine)

        if (!response.ok) {
            console.error(`Failed to fetch groups. Status: ${response.status}`);
            console.log(response);

            return (
                <main className="groups-page">
                    <p>Unable to load groups (Error {response.status}).</p>
                </main>
            );
        }

        const data = await response.json()

        if (data.length === 0) {
            return (
                <main className="groups-page">
                    <GroupsSidebar />

                    {search ? (
                        <p>No results for "{search}".</p>
                    ) : (
                        <p>No groups yet.</p>
                    )}
                </main>
            );
        }

        return (
            <main className="groups-page">
                <GroupsSidebar />
                <GroupsList groups={data} />
            </main>
        );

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