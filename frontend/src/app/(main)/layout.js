import AuthGuard from "@/components/AuthGuard";
import { AuthProvider } from "@/components/AuthProvider";
import Header from "@/components/layout/Header";
import SideBar from "@/components/layout/Sidebar";

export default function MainLayout({ children }) {
  return (
    <AuthProvider>
      <AuthGuard>
        <Header />
        <SideBar />
        <main>
          {children}
        </main>
      </AuthGuard>
    </AuthProvider>
  );
}