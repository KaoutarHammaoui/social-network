import FollowButton from "./FollowButton";

export default function ProfileHeader({profile}) {
    return (
        <section className="profile-header">
            {profile.avatar && (
                <img
                    src={profile.avatar}
                    alt={`${profile.first_name}'s avatar`}
                />
            )}
            <div>
                <h1>{profile.first_name} {profile.last_name}</h1>
                {profile.nickname && (
                    <p>@{profile.nickname }</p>
                )}
            </div>
            <FollowButton profile={profile}/>
        </section>
    )
}