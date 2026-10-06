export default function ProfileStats({followers, followings, onShowList }) {

    return (
        <section className="profile-stats">
            <button className="profile-stat-button" onClick={()=>onShowList("followers")}>
                <strong className="profile-stat-count">{followers}</strong>
                <span className="profile-stat-label">Followers</span>
            </button>
            <button className="profile-stat-button" onClick={()=>onShowList("followings")}>
                <strong className="profile-stat-count">{followings}</strong>
                <span className="profile-stat-label">Following</span>
            </button>
        </section>
    )
}
