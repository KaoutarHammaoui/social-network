export default function ChatPage() {
    return (
        /* =========================================================
           CHAT PAGE
           ---------------------------------------------------------
           PRESENTATION ONLY. The same <h1> and <p> text are rendered. No
           conversation, message or WebSocket logic is added - this is purely the
           visual shell for the page.

           WHAT CHANGED
           1. The page-level <main> became a <div>; the (main) layout already
              provides the single <main> landmark.
           2. `.page` + the shared header classes, so the page title is styled
              like every other page title.
           3. `.chat` lays out the two regions the page is designed around: a
              conversation list (left) and the open thread (right). `.chat` is
              a grid that collapses to a single column on tablet, where the
              conversation list becomes a horizontal, scrollable strip above the
              thread - the familiar mobile chat pattern.
           4. `.chat__thread` marks the right-hand region. Its existing <h1> and
              <p> sit inside it, so the page already reads as a chat surface
              (white card, hairline border, rounded corners) rather than as
              loose text on a page background. The dashed empty state makes it
              clear the thread is awaiting conversations.

           These classes are also what the message bubbles, composer and
           conversation list will use - defined now, in features.css section 7,
           so there is one chat visual language rather than a new one later.
           ========================================================= */
        <div className="page">
            <div className="chat">
                <div className="chat__thread">
                    <h1 className="page__title">Chat</h1>

                    <div className="state">
                        <p className="state__text">Discover and join chat.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
