import { getFullImageUrl } from "@/lib/api/client/api";
import PostCommentHeader from "./PostCommentHeader";
import ExpandableText from "./ExpandableText";

export default function CommentCard({ comment }) {
    return (
        <article className="comment-card">
            <PostCommentHeader item={comment} />

            <ExpandableText content={comment.content} />

            {comment.imagePath && (
                <img
                    src={getFullImageUrl(comment.imagePath)}
                    alt="Comment attachment"
                />
            )}
        </article>
    )
}
