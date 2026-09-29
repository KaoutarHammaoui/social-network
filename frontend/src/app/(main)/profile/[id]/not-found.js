export default function NotFound() {
    /* =========================================================
       PROFILE NOT-FOUND
       PRESENTATION ONLY. Both text strings are unchanged. The page-level <main>
       became a <div className="page"> and the two elements sit inside a dashed
       `.state` panel - neutral, not red, because a missing profile is an
       expected outcome rather than a failure.
       ========================================================= */
    return (
        <div className="page">
            <div className="state">
                <h1 className="state__title">Profile not found</h1>
                <p className="state__text">This profile doesn't exist.</p>
            </div>
        </div>
    );
}
