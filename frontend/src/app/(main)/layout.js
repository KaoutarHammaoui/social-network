
import AuthGuard from "@/components/AuthGuard";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";


export default function MainLayout({ children }) {
    return (
        <AuthProvider>
        <AuthGuard>
            <Navbar />

            {/* =========================================================
                APP SHELL
                ---------------------------------------------------------
                PRESENTATION ONLY. The providers, the guard, the component
                order and the single <main> landmark are all unchanged.

                WHAT CHANGED
                1. `className="app"` (already present) is now a centred,
                   width-constrained grid instead of an unstyled block, so
                   pages no longer stretch to the full viewport width.
                2. `className="app__main"` on the existing <main> - the one
                   main landmark for all authenticated routes.

                WHY
                layout.css declares `.app:has(> .app__aside)` as a
                two-column grid. That means if a sidebar component is ever
                rendered here as the first child, the shell becomes
                "sidebar + content" automatically. With no sidebar present the
                content simply fills the single column. No markup change is
                needed now or later - purely a CSS hook.
                ========================================================= */}
            <div className="app">
              {/* <Sidebar /> */}
                <main className="app__main">
                  {children}
                </main>
            </div>
        </AuthGuard>
    </AuthProvider>
    )
}
