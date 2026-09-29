import Image from "next/image";
import styles from "./page.module.css";

export default function HomePage() {
  return (
      /* =========================================================
         HOME / FEED PAGE
         ---------------------------------------------------------
         PRESENTATION ONLY. The two headings and the empty <section> are
         unchanged - no data, no fetches, no handlers are added.

         WHAT CHANGED
         1. The page-level <main> became a <div>. The (main) layout already
            renders the page's single <main> landmark; having a second one
            nested inside it is an accessibility problem.
         2. `.page page--narrow` gives the feed a reading-width column and the
            standard vertical rhythm between header and content.
         3. `.page__header` / `.page__title` / `.page__subtitle` establish the
            page-title treatment. A page title is now visually distinct from the
            navbar wordmark and from every card title, which is what lets a
            user answer "what is this page?" immediately.
         4. The existing <section> became `.section` with the shared
            `.section__head` / `.section__title` pair, and the (currently empty)
            posts region became `.feed`. The structure is in place so the feed
            inherits the same spacing and card treatment as every other list in
            the app the moment it renders content.
         ========================================================= */
      <div className="page page--narrow">
        <header className="page__header">
          <h1 className="page__title">Home</h1>
        </header>

        <section className="section">
          <div className="section__head">
            <h2 className="section__title">Latest posts</h2>
          </div>

          {/* Empty `.feed` container. The spacing and card treatment the feed
              will use are already in place, so posts inherit the same rhythm
              and surface as every other list in the app once they render. */}
          <div className="feed" />
        </section>
      </div>
  )
}
