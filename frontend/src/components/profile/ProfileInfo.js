export default function ProfileInfo({ profile }) {
    return (
        <section className="profile-info">
            <h2>About</h2>
            <p>{profile.about_me || "No bio available."}</p>
            {profile.gender && (
                <div>
                    <span>Gender</span>
                    <span>{profile.gender}</span>
                </div>
            )}
            {profile.email && (
                <div>
                    <span>Email</span>
                    <span>{profile.email}</span>
                </div>
            )}
        </section>
    )
}