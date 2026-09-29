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

    try {
        const response = await getGroups(search, mine, page)

        if (!response.ok) {
            console.error(`Failed to fetch groups. Status: ${response.status}`);
            console.log(response);

            /* =========================================================
               ERROR BRANCH
               PRESENTATION ONLY. The message text and the `response.status`
               interpolation are unchanged.

               The page-level <main> became a <div> (the layout already provides
               the single <main> landmark) and gained `.page`, so an error is
               presented as a proper page with a consistent container rather than
               as a bare sentence floating on the background. `.error-state`
               replaces the loose <p> with a contained, clearly-bordered panel
               and a non-alarming red treatment.
               ========================================================= */
            return (
                <div className="page">
                    <div className="error-state">
                        <p className="error-state__text">
                            Unable to load groups (Error {response.status}).
                        </p>
                    </div>
                </div>
            );
        }

        const groups = await response.json()
        const hasPrev = page > 1
        const hasNext = groups.length > 10
        const displayedGroups = groups.slice(0, 10)

        return (
            /* =========================================================
               SUCCESS BRANCH
               PRESENTATION ONLY. `getGroups`, the `response.ok` check, the
               `slice(0, 10)`, `hasPrev` / `hasNext`, both `createGroupsUrl`
               calls, both <Link> destinations, the `PAGE {page}` text and the
               `<GroupsPageContent groups search />` props are all unchanged.

               WHAT CHANGED
               1. <main> -> <div className="page">. See note above.
               2. The two previous/next <Link>s and the page indicator were
                  grouped into a new `<nav className="pagination">`. This is a
                  layout-only wrapper with no props and no handlers, and it is
                  what lets the three items sit on one centred, evenly spaced
                  row instead of flowing as inline text.
               3. `.pagination__link` on both Links (so they read as
                  navigation controls rather than as blue prose) and
                  `.pagination__page` on the existing `<p>PAGE {page}</p>` so
                  the page number reads as quiet metadata. `aria-label` was added
                  to the nav for assistive tech.
               ========================================================= */
            <div className="page">
                <GroupsPageContent
                    groups={displayedGroups}
                    search={search}
                />

                <nav className="pagination" aria-label="Groups pagination">
                    {hasPrev && (
                        <Link
                            className="pagination__link"
                            href={prevURL}
                        >
                            ← Previous
                        </Link>
                    )}
                    <p className="pagination__page">PAGE {page}</p>
                    {hasNext && (
                        <Link
                            className="pagination__link"
                            href={nextURL}
                        >
                            Next →
                        </Link>
                    )}
                </nav>
            </div>
        )

    } catch (error) {
        console.error("groupsList Error:", error);
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred.";

        /* =========================================================
           CATCH BRANCH
           PRESENTATION ONLY. The `errorMessage` computation and the
           `groups-page` class are preserved. The page-level <main> became a
           <div className="page"> and the loose <p> became a contained
           `.error-state` panel, matching the `!response.ok` branch above so the
           two failure paths look identical.
           ========================================================= */
        return (
            <div className="page">
                <div className="error-state">
                    <p className="error-state__text">
                        Error: {errorMessage}
                    </p>
                </div>
            </div>
        );
    }
}
