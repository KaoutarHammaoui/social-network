
import AuthGuard from "@/components/AuthGuard";
import { AuthProvider } from "@/components/AuthProvider";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";


export default function MainLayout({ children }) {
  return (
    <AuthProvider>
        <AuthGuard>
            <Navbar />
            
            <div className="app">
              {/* <Sidebar /> */}
                <main>
                  {children}
                </main>
            </div>
        </AuthGuard>
    </AuthProvider>
  );
}