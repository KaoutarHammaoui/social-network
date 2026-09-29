import RegistartionForm from '@/components/RegistartionForm'

export default function RegisterPage() {
    return (
        /* =========================================================
           REGISTER PAGE
           ---------------------------------------------------------
           PRESENTATION ONLY. The same heading text and the same
           `<RegistartionForm />` with no props are rendered.

           WHAT CHANGED
           The page-level <main> became a <div> because the (auth) layout
           already provides the page's single <main> landmark.

           Added `.auth__card--wide` in addition to the shared card classes.
           WHY: the registration form has ten fields, so the card is wider and
           the form is laid out in two columns on desktop. A 460px
           single-column card would make a long, cramped form.

           NOTE ON THE MISSING SUBTITLE
           An earlier pass of this redesign added a "Join the network and start
           sharing with people you know." line under the title. That is new
           user-visible copy, and this task is presentation only, so it was
           removed along with its now-unused `.auth__subtitle` rule.

           PROMOTED <h2> -> <h1>
           The Navbar's site-wide <h1>Social Network</h1> was demoted to a
           <span> in this redesign, which removed the only <h1> from the
           register screen. "Create an account" is the page's own title, so it is
           promoted instead. No text was changed.
           ========================================================= */
        <div className="auth__card auth__card--wide">
            <header className="auth__head">
                <h1 className="auth__title">Create an account</h1>
            </header>

            <RegistartionForm />
        </div>
    )
}
