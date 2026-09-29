"use client";

export default function Error({ error, reset }) {
    /* =========================================================
       GROUP DETAIL ERROR BOUNDARY
       PRESENTATION ONLY. Identical treatment to the groups list error boundary:
       the `{error.message}` interpolation, the `onClick={() => reset()}`
       handler, the "Try again" label and the signature are unchanged. Only
       classNames were added, so the two error boundaries cannot drift apart
       visually.
       ========================================================= */
    return (
        <div className="error-state">
            <h2 className="error-state__title">Something went wrong.</h2>
            <p className="error-state__text">{ error.message}</p>

            <div className="error-state__actions">
                <button className="btn btn--primary" onClick={() => reset()}>
                    Try again
                </button>
            </div>
        </div>
    );
}
