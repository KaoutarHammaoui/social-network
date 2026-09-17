export default function GroupsPage() {
    return (
        <main>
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