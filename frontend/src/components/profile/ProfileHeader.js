export default function ProfileHeader({profile}) {
    return (
        <section className="profile-header">
            <img
                src={profile.avatar}
                alt={`${profile.first_name}'s avatar`}
            />
            <div>
                <h1>{profile.first_name} {profile.last_name}</h1>
                <p>@{profile.nickname }</p>
            </div>
        </section>
    )
}