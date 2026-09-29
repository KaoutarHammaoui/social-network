export default function NotFound() {
    /* =========================================================
       GROUP NOT-FOUND
       PRESENTATION ONLY. Both text strings are unchanged. The page-level
       <main> became a <div className="page"> (the layout provides the single
       <main> landmark) and the two bare elements are placed inside a dashed
       `.state` panel, so "this group doesn't exist" is presented as a clear,
       centred, quiet placeholder rather than as two loose headings.

       Deliberately NOT red: a missing resource is an expected outcome, not a
       failure, so it gets the neutral `.state` treatment and not
       `.error-state`.
       ========================================================= */
    return (
        <div className="page">
            <div className="state">
                <h1 className="state__title">Group not found</h1>
                <p className="state__text">This Group doesn't exist.</p>
            </div>
        </div>
    );
}
