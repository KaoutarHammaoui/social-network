import UserCard from "../user/UserCard";

export default function FollowingList({ followings }) {
    if (!followings) {
        return
    }
    return (
        <section className="followings">
            <h2>Following</h2>

            {followings.length === 0 ? (
                <p>Not following anyone yet.</p>
            ) : (
                    followings.map((user) => (
                        <UserCard
                            key={user.user_id}
                            user={user}
                        />
                    ))
            )}
        </section>
    )
}