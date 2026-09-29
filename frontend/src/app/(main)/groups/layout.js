export default function GroupsLayout({ children }) {
    return (
        /* =========================================================
           GROUPS LAYOUT
           ---------------------------------------------------------
           PRESENTATION ONLY. The existing `<div className="groups">` and
           `{children}` are unchanged.

           WHAT CHANGED
           `.groups` now has a rule: it is a plain vertical flow container that
           stretches to the width of the page column. The two-column
           sidebar + results grid lives one level down, on `.groups-page`
           (in GroupsPageContent), because that is where the sidebar actually
           renders - keeping the grid next to its own content means the layout
           is self-contained and cannot be broken by a sibling.
           ========================================================= */
        <div className="groups">
                  {children}
            </div>
    )
}
