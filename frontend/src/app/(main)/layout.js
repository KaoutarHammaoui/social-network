import AuthGuard from "@/components/AuthGuard";
import { AuthProvider } from "@/components/AuthProvider";
import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import SideBar from "@/components/Sidebar";

export default function MainLayout({ children }) {
  return (
    <AuthProvider>
      <AuthGuard>
            <Header   />
            <SideBar />
            <main>
              {children}
            </main>
      </AuthGuard>
    </AuthProvider>
  );
}