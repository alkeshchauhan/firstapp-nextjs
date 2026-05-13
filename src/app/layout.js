import "./globals.css";
import Sidebar from "./components/Sidebar";

export const metadata = {
  title: "Admin Panel",
  description: "Next.js CRUD App",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>

        <div className="flex">

          {/* Sidebar */}
          <Sidebar />

          {/* Main Content */}
          <main className="flex-1 bg-slate-100 min-h-screen p-8">
            {children}
          </main>

        </div>

      </body>
    </html>
  );
}