export default function AuthLayout({ children }) {
    return (
        /* =========================================================
           AUTH LAYOUT
           ---------------------------------------------------------
           PRESENTATION ONLY. The single <main> landmark and `{children}` are
           unchanged.

           WHAT CHANGED
           Added `className="auth"`. `.auth` centres its child card on the
           page background and paints the very soft brand-tinted radial wash
           behind it (see features.css section 9).

           WHY
           Login and register are focus screens: there is no navigation and
           nothing else competing for attention. A quiet background plus one
           centred card makes the form the unambiguous focal point, and it
           means the auth screens share the same surface language as every
           other page.
           ========================================================= */
        <main className="auth">
            {children}
        </main>
    )
}
