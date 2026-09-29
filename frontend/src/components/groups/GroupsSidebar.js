import Link from "next/link";
import GroupSearch from "./GroupsSearch";

export default function GroupsSidebar({ onCreateGroup }) {
    /* =========================================================
       GROUPS SIDEBAR
       ---------------------------------------------------------
       PRESENTATION ONLY. The same three <Link> targets, the same
       `onCreateGroup` callback, the same heading texts and the same order
       (title, search, create, "Discover" label, nav) are rendered.

       WHAT CHANGED
       1. `className="sidebar groups__sidebar"` on the existing <aside>.
          `.sidebar` gives it a quiet surface: a hairline border, generous
          padding and NO shadow - sidebars are structural, so they should
          recede behind the content they support.
       2. `className="sidebar__title"` on the "Groups" heading and
          `className="sidebar__group-title"` on the "Discover" heading. The
          latter is the small/uppercase/wide-tracked "label" treatment, which
          tells the user it labels a group of links rather than being a
          competing section title.
       3. `className="search-form"` on the existing <form> so the input and
          button read as one control instead of two loose elements.
       4. `className="nav-list"` on the <nav> and `className="nav-list__link"`
          on each <Link>, so both are styled as a vertical nav list.
       5. The create button becomes `btn btn--primary btn--block` - the single
          most important action in this sidebar.

       NOTE ON ACTIVE STATE
       `.nav-list__link--active` exists in the stylesheet (indigo tint + left
       accent bar) for whenever the current route is known. It is NOT applied
       here because applying it would require reading the current URL, i.e. new
           logic. `aria-current="page"` is also supported by the CSS and will
             take precedence automatically if it is ever added.
       ========================================================= */
    return (
        <aside className="sidebar groups__sidebar">
            {/* PROMOTED <h2> -> <h1>: this is the page's real title.
                The Navbar previously carried a site-wide <h1>Social Network</h1>
                which served as the top heading on every route, including this
                one. The redesign demoted that to a <span> (a site name in the
                chrome should not be a document heading), which left /groups with
                no <h1> at all. Rather than reintroduce the navbar heading, the
                sidebar title is promoted: same word, no new copy, and it is
                genuinely what the page is. "Discover" below it stays an <h3> so
                the outline remains title > section. */}
            <h1 className="sidebar__title">Groups</h1>

            <GroupSearch />

            <button
                type="button"
                className="btn btn--primary btn--block"
                onClick={onCreateGroup}
            >
                Create Group
            </button>

            <h3 className="sidebar__group-title">Discover</h3>

            <nav className="nav-list">
                <Link href="/groups" className="nav-list__link">
                    <span className="nav-list__label">
                        All Groups
                    </span>
                </Link>

                <Link href="/groups?mine=true" className="nav-list__link">
                    <span className="nav-list__label">
                        My Groups
                    </span>
                </Link>
            </nav>
        </aside>
    );
}
