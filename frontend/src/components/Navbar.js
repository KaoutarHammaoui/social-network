"use client";
import { useAuth } from "./AuthProvider"

export default function Navbar() {
    const { user, loading, logout } = useAuth();

    /* =========================================================
       NAVBAR
       ---------------------------------------------------------
       PRESENTATION ONLY. The logic is byte-for-byte the same: the same
       `useAuth()` values, the same three-way `loading ? ... : user ? ... : ...`
       conditional, the same `logout` handler, and the same commented-out
       nav block. Only className values were added and a purely presentational
       span wrapper was inserted.

       WHAT CHANGED (visual only)
       A bare <nav> became a proper app header. The brand wordmark is no
       longer an <h1> (it competed with real page titles for the same heading
       level), the signed-in identity is a compact name-over-handle stack, and
       the Logout control is a ghost button rather than a default grey button.

       WHY
       The header has to be clearly *separable* from the content without
       dominating the page, so it uses a light surface, a hairline bottom border
       and a very small shadow. It is also sticky, so identity and logout stay
       reachable while scrolling a long feed.
       ========================================================= */
    return (
        <nav className="navbar">
            {/* `.navbar__inner` shares the page's max-width so the header
                content lines up exactly with the content below it. */}
            <div className="navbar__inner">
                {/* BRAND LOCK-UP.
                    The gradient mark is the one saturated element in the
                    header - it is the product's identity anchor. `aria-hidden`
                    because the adjacent wordmark already states the name. */}
                <span className="navbar__brand">
                    <span className="navbar__brand-mark" aria-hidden="true">SN</span>
                    <span className="navbar__brand-text">Social Network</span>
                </span>

                {/* Spacer pushes the identity + action to the far right of
                    the row without needing `justify-content: space-between`
                    (which would also spread the brand and the profile apart
                    unpredictably at small widths). */}
                <span className="navbar__spacer" />

                {/* IDENTITY / STATUS.
                    `.navbar__user` stacks the name over the handle so the block
                    has a clear reading order (name = primary, handle =
                    secondary). `.navbar__status` keeps the "Not logged in" and
                    "Loading..." states from looking like broken layout. */}
                {loading ? (
                    <p className="navbar__status">Loading...</p>
                ) : user ? (
                    <>
                        <div className="navbar__user">
                            <p className="navbar__user-name">{user.first_name}</p>
                            {user.nickname && (
                                <p className="navbar__user-handle">@{user.nickname}</p>
                            )}
                        </div>

                        {/* Logout stays inside the same `user` branch it was
                            always in, so it renders in exactly the same
                            circumstances as before. */}
                        <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            onClick={logout}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <p className="navbar__status">Not logged in</p>
                )}
            </div>

            {/* The original navigation block is left exactly as it was -
                commented out and untouched. Classes for it already exist in
                layout.css, but enabling it is a functional decision, not a
                design one, so it stays disabled. */}
            {/* <div className="navbar__nav">
                <a href="/">Home</a>
                <a href="/groups">Groups</a>
                <a href="/notifications">Notifications</a>
                <a href="/chat">Chat</a>
            </div> */}
        </nav>
    )
}
