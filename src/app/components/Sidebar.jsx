"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Sidebar() {
  const pathname = usePathname();

  const menus = [
    {
      name: "Users",
      path: "/users",
    },
    {
      name: "Posts",
      path: "/posts",
    },
    {
      name: "Reviews",
      path: "/review",
    },
    {
        name: "Faq",
        path: "/faq",
    },
    {
        name: "Contacts",
        path: "/contacts",
    }
  ];

  return (
    <div className="w-72 min-h-screen bg-slate-900 text-white p-6">

      {/* Logo */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold">
          Admin Panel
        </h1>

        <p className="text-slate-400 text-sm mt-2">
          Next.js CRUD System
        </p>
      </div>

      {/* Menu */}
      <div className="space-y-3">
        {menus.map((menu) => {
          const active = pathname === menu.path;

          return (
            <Link
              key={menu.path}
              href={menu.path}
              className={`block rounded-xl px-4 py-3 transition font-medium ${
                active
                  ? "bg-blue-600 text-white"
                  : "hover:bg-slate-800 text-slate-300"
              }`}
            >
              {menu.name}
            </Link>
          );
        })}
      </div>
    </div>
  );
}