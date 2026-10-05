export default function ProfileStats({followers, followings, onShowList }) {

    return (
        <section className="profile-stats">
            <button onClick={()=>onShowList("followers")}>
                <strong>{followers}</strong>
                <span>Followers</span>
            </button>
            <button onClick={()=>onShowList("followings")}>
                <strong>{followings}</strong>
                <span>Following</span>
            </button>
        </section>
    )
}