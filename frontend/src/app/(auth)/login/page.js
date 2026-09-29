import LoginForm from '@/components/LoginForm';

export default function LoginPage() {
    return (
        /* =========================================================
           LOGIN PAGE
           ---------------------------------------------------------
           PRESENTATION ONLY. The same heading text and the same
           `<LoginForm />` with no props are rendered.

           WHAT CHANGED
           The page-level <main> became a <div>. It was previously nested
           *inside* the layout's <main>, which produced two <main> landmarks on
           the same page - an accessibility problem, since a page should have
           exactly one. The outer (layout) <main> remains the landmark.

           Added `.auth__card` and `.auth__head` so the form sits in a proper
           elevated card with a single, unambiguous title.

           NOTE ON THE MISSING SUBTITLE
           An earlier pass of this redesign added a "Welcome back. Sign in to
           continue." line under the title. That is new user-visible copy, and
           this task is presentation only, so it was removed. `.auth__subtitle`
           is likewise not defined in the CSS - there is no orphan rule left
           behind for markup that does not exist.

           PROMOTED <h2> -> <h1>
           The Navbar's site-wide <h1>Social Network</h1> was demoted to a
           <span> in this redesign, which removed the only <h1> from the login
           screen. "Login" is the page's own title, so it is promoted instead.
           No text was changed.
           ========================================================= */
        <div className="auth__card">
            <header className="auth__head">
                <h1 className="auth__title">Login</h1>
            </header>

            <LoginForm/>
        </div>
    )
}
