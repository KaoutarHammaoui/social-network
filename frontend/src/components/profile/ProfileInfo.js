export default function ProfileInfo({ profile }) {
    return (
        <section className="profile-info">
            <h2 className="profile-section-title">About</h2>
            <p className="profile-bio">{profile.about_me || "No bio available."}</p>
            {profile.gender && (
                <div className="profile-info-row">
                    <span className="profile-info-label">Gender</span>
                    <span className="profile-info-value">{profile.gender}</span>
                </div>
            )}
            {profile.email && (
                <div className="profile-info-row">
                    <span className="profile-info-label">Email</span>
                    <span className="profile-info-value">{profile.email}</span>
                </div>
            )}
        </section>
    )
}
