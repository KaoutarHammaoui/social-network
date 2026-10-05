export default function ProfileStats({followers, followings, onShowList }) {
    if (!followers && !followings) {
        return
    }
    
    if (!followings) {
        return (
            <section className="profile-stats">
            <button onClick={()=>onShowList("followers")}>
                <strong>{followers.length}</strong>
                <span>Followers</span>
            </button>
        </section>
        )
    }
    if (!followers) {
        return (
            <section className="profile-stats">
            <button onClick={()=>onShowList("followings")}>
                <strong>{followings.length}</strong>
                <span>Following</span>
            </button>
        </section>
        )
    }
    return (
        <section className="profile-stats">
            <button onClick={()=>onShowList("followers")}>
                <strong>{followers.length}</strong>
                <span>Followers</span>
            </button>
            <button onClick={()=>onShowList("followings")}>
                <strong>{followings.length}</strong>
                <span>Following</span>
            </button>
        </section>
    )
}