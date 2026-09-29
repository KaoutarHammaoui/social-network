"use client";

export default function Error({ error, reset }) {
    /* =========================================================
       GROUPS ERROR BOUNDARY
       PRESENTATION ONLY. The `{error}` interpolation, the
       `onClick={() => reset()}` handler, the button label "Try again" and the
       component signature are all unchanged.

       WHAT CHANGED
       `.error-state` + `__title` / `__text` / `__actions`. A routed error
       boundary is a real failure, so it gets a contained panel with a
       restrained red border and a single, obvious recovery action - a filled
       primary button, because "Try again" is the only thing the user can do
       here. It is a calmer, more actionable version of what was previously an
       <h2> and a <p> sitting directly on the page background.
       ========================================================= */
    return (
        <div className="error-state">
            <h2 className="error-state__title">Something went wrong.</h2>
            <p className="error-state__text">{ error}</p>

            <div className="error-state__actions">
                <button className="btn btn--primary" onClick={() => reset()}>
                    Try again
                </button>
            </div>
        </div>
    );
}
