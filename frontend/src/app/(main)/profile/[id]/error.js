"use client";

export default function Error({ error, reset }) {
    return (
        <main className="profile-state-page">
            <div className="profile-state-card profile-error-state">
                <div className="profile-state-icon">
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                </div>

                <h2 className="profile-state-title">
                    Something went wrong.
                </h2>

                <p className="profile-state-message">
                    {error.message || "An unexpected error occurred."}
                </p>

                <button
                    className="profile-state-btn"
                    onClick={() => reset()}
                >
                    Try again
                </button>
            </div>
        </main>
    );
}