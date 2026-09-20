import GroupsSidebar from "@/components/groups/GroupsSidebar";

export default async function GroupsPage({ searchParams }) {
    const params = await searchParams
    return (
        <main>
            <GroupsSidebar />
            <h1>Groups</h1>
            <p>Discover and join groups.</p>
        </main>
    )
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