export default function ProfileStats({profile}) {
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