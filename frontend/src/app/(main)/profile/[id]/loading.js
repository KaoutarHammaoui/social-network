export default function Loading() {
    return (
        <main className="profile-state-page">
            <div className="profile-state-card profile-loading-state">
                <span className="profile-loading-spinner"></span>

                <p className="profile-state-message">
                    Loading Profile...
                </p>
            </div>
        </main>
    );
}