export default function ProfileStats({ profile }) {
    if (!profile.followers && !profile.followings) {
        return
    }
    
    if (!profile.followings) {
        return (
            <section className="profile-stats">
            <div>
                <strong>{profile.followers.length}</strong>
                <span>Followers</span>
            </div>
        </section>
        )
    }
    if (!profile.followers) {
        return (
            <section className="profile-stats">
            <div>
                <strong>{profile.followings.length}</strong>
                <span>Following</span>
            </div>
        </section>
        )
    }
    return (
        <section className="profile-stats">
            <div>
                <strong>{profile.followers.length}</strong>
                <span>Followers</span>
            </div>
            <div>
                <strong>{profile.followings.length}</strong>
                <span>Following</span>
            </div>
        </section>
    )
}