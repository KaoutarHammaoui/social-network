export default function NotFound() {
    return (
        <main className="profile-state-page">
            <div className="profile-state-card profile-not-found-state">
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
                        <line x1="8" y1="8" x2="16" y2="16" />
                        <line x1="16" y1="8" x2="8" y2="16" />
                    </svg>
                </div>

                <h1 className="profile-state-title">
                    Profile not found
                </h1>

                <p className="profile-state-message">
                    This profile doesn't exist.
                </p>
            </div>
        </main>
    );
}