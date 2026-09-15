
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";


export default function MainLayout({ children }) {
  return (
    <>
        <Navbar />
        <div className="app">
          {/* <Sidebar /> */}
          <main>
            {children}
          </main>
        </div>
    </>
  );
}