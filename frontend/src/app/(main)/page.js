"use client";
import CreatePostFeed from "@/components/CreatePostFeed";
import PostsFeed from "@/components/PostsFeed";
import { useState } from "react";

export default function HomePage() {
  const [refreshP, setRefreshP] = useState(false)
  return (
    <div className="feed-layout">
      <section className="feed-main">
        <CreatePostFeed  setRefreshP={setRefreshP} />
        <PostsFeed refresh= {refreshP}  setRefreshP={setRefreshP} />
      </section>

      <aside className="feed-sidebar">
      </aside>
    </div>
  );
}