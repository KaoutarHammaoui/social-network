"use client";
import CreatePostFeed from "@/components/posts/CreatePostFeed";
import PostContent from "@/components/posts/PostContent";
import { useState } from "react";

export default function HomePage() {
  const [refreshP, setRefreshP] = useState(false)
  return (
    <div className="feed-layout">
      <section className="feed-main">
        <CreatePostFeed  setRefreshP={setRefreshP} />
        <PostContent typeContent={"feed"} refresh= {refreshP}  setRefreshP={setRefreshP} />
      </section>

      <aside className="feed-sidebar">
      </aside>
    </div>
  );
}