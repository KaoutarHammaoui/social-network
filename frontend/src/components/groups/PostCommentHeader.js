import { getAvatar } from "@/lib/utils/helpers";
import Link from "next/link";

export default function PostCommentHeader({ item }) {
    const fullName = `${item.firstName} ${item.lastName}`.trim()
    const createdAt = new Date(item.createdAt * 1000)
    console.log(item);
    
    return (
        <Link href={`/profile/${item.authorId}`}>
            <header className="post-comment-header">
                    <img
                        className="post-comment-header__avatar"
                        src={getAvatar(item.avatarPath)}
                        alt={`${fullName}'s avatar`}
                    />

                    <div className="post-comment-header__details">
                        <p className="post-comment-header__name">{fullName}</p>
                        <time className="post-comment-header__created-at" dateTime={createdAt.toISOString()}>
                            {createdAt.toLocaleString()}
                        </time>
                    </div>
            </header>
        </Link>
    );
}
