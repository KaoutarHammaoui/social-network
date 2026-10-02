import { getFullImageUrl } from "@/lib/api/client/api";
import PostCommentHeader from "./PostCommentHeader";

export default function CommentCard({ comment }) {
    return (
        <article className="comment-card">
            <PostCommentHeader item={comment} />

            <p>{comment.content}</p>

            {comment.imagePath && (
                <img
                    src={getFullImageUrl(comment.imagePath)}
                    alt="Comment attachment"
                />
            )}
        </article>
    )
}
