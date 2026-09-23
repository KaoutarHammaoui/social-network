import UserCard from "../user/UserCard";

export default function FollowersList({ followers }) {
    if (!followers) {
        return 
    }
    return (
        <section className="followers">
            <h2>Followers</h2>

            {followers.length === 0 ? (
                <p>No followers yet.</p>
            ) : (
                    followers.map((user) => (
                        <UserCard
                            key={user.user_id}
                            user={user}
                        />
                    ))
            )}
        </section>
    )
}