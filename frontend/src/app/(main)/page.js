import PostsFeed from "@/components/PostsFeed";

export default function HomePage() {
  return (
    <div className="feed-layout">
      <section className="feed-main">
        <PostsFeed />
      </section>

      <aside className="feed-sidebar">
      </aside>
    </div>
  );
}