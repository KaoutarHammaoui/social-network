import Link from "next/link";

export default function UserCard({user}) {
    return (
        <Link href={`/profile/${user.user_id}`}>

            <img
                    src={user.avatar}
                    alt=""
            />

            <div>
                <p>{user.first_name} {user.last_name}</p>
                <span>@{ user.nickname}</span>
            </div>
        </Link>
    )
}