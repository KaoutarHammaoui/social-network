export default function Loading() {
    /* =========================================================
       PROFILE LOADING BOUNDARY
       PRESENTATION ONLY. The "Loading Profile..." text is unchanged; the same
       `.loading` block used by the groups boundaries is applied so all loading
       states in the app are consistent.

       The first bar is taller to hint at the shape of the profile identity
       block that is about to arrive.
       ========================================================= */
    return (
        <div className="loading" role="status" aria-live="polite">
            <span className="loading__label">Loading Profile...</span>
            <div className="loading__bars" aria-hidden="true">
                <div className="loading__bar loading__bar--tall" />
                <div className="loading__bar loading__bar--short" />
                <div className="loading__bar" />
            </div>
        </div>
    );
}
