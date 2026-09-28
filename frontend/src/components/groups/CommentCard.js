import { getFullImageUrl } from "@/lib/api/client/api";

export default function CommentCard({ comment }) {
    return (
        <article className="comment-card">
            <header>
                {comment.avatarPath && (
                    <img
                        src={comment.avatarPath}
                        alt={`${comment.firstName} ${comment.lastName}`}
                    />
                )}

                <div>
                    <p>
                        {comment.firstName} {comment.lastName}
                    </p>
                    {comment.username && <p>@{comment.username}</p>}
                </div>
            </header>

            <p>{comment.content}</p>

            {comment.imagePath && (
                <img
                    src={getFullImageUrl(comment.imagePath)}
                    alt="Comment attachment"
                />
            )}

            <p>
                {new Date(comment.createdAt * 1000).toLocaleString()}
            </p>
        </article>
    )
}
