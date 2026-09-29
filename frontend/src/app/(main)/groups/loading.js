export default function Loading() {
    /* =========================================================
       GROUPS LOADING BOUNDARY
       PRESENTATION ONLY. The "Loading groups..." text is unchanged; it is now
       the label of a `.loading` block rather than a bare paragraph, so the
       waiting state looks like a deliberate part of the page instead of a
       stray line of text.

       The `.loading__bars` are pure decoration (a slow, low-contrast shimmer)
       that gives the wait a sense of shape. They are removed entirely under
       `prefers-reduced-motion` (see states.css).
       ========================================================= */
    return (
        <div className="loading" role="status" aria-live="polite">
            <span className="loading__label">Loading groups...</span>
            <div className="loading__bars" aria-hidden="true">
                <div className="loading__bar loading__bar--tall" />
                <div className="loading__bar loading__bar--tall" />
                <div className="loading__bar loading__bar--tall" />
                <div className="loading__bar loading__bar--short" />
            </div>
        </div>
    );
}
