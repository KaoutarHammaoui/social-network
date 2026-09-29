export default function Loading() {
    /* =========================================================
       GROUP DETAIL LOADING BOUNDARY
       PRESENTATION ONLY. The "Loading Group..." text is unchanged; the same
       `.loading` block used by every other loading boundary is applied so the
       wait looks consistent across the app.
       ========================================================= */
    return (
        <div className="loading" role="status" aria-live="polite">
            <span className="loading__label">Loading Group...</span>
            <div className="loading__bars" aria-hidden="true">
                <div className="loading__bar loading__bar--tall" />
                <div className="loading__bar loading__bar--tall" />
                <div className="loading__bar" />
            </div>
        </div>
    );
}
