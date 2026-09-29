"use client";

export default function Error({ error, reset }) {
    /* =========================================================
       PROFILE ERROR BOUNDARY
       PRESENTATION ONLY. The `error.message || "An unexpected error occurred."`
       fallback, the `onClick={() => reset()}` handler, the "Try again" label
       and the signature are unchanged. Only classNames were added, matching
       the other two error boundaries exactly.
       ========================================================= */
    return (
        <div className="error-state">
            <h2 className="error-state__title">Something went wrong.</h2>
            <p className="error-state__text">{ error.message || "An unexpected error occurred."}</p>

            <div className="error-state__actions">
                <button className="btn btn--primary" onClick={() => reset()}>
                    Try again
                </button>
            </div>
        </div>
    );
}
