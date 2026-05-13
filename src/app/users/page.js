"use client";

import { useEffect, useState } from "react";

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        loadUsers();
    }, []);

    async function loadUsers() {
        setLoading(true);

        const response = await fetch("/api/users");
        const data = await response.json();

        setUsers(data);
        setLoading(false);
    }

    async function handleCreate(event) {
        event.preventDefault();
        setError("");

        if (!email) {
            setError("Email is required.");
            return;
        }

        const response = await fetch("/api/users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ name, email }),
        });

        if (!response.ok) {
            const body = await response.json();
            setError(body.error || "Failed to create user.");
            return;
        }

        setName("");
        setEmail("");

        loadUsers();
    }

    async function handleDelete(id) {
        await fetch(`/api/users/${id}`, {
            method: "DELETE",
        });

        loadUsers();
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-10 px-4">
            <div className="max-w-5xl mx-auto">

                {/* Heading */}
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-bold text-slate-800">
                        User CRUD App
                    </h1>
                    <p className="text-slate-600 mt-2">
                        Next.js + Prisma + PostgreSQL
                    </p>
                </div>

                {/* Form Card */}
                <div className="bg-white shadow-xl rounded-2xl p-8 mb-10 border border-slate-200">
                    <h2 className="text-2xl font-semibold mb-6 text-slate-800">
                        Create New User
                    </h2>

                    <form onSubmit={handleCreate} className="space-y-5">

                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Email *
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl">
                                {error}
                            </div>
                        )}

                        {/* Button */}
                        <button
                            type="submit"
                            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 rounded-xl transition duration-200"
                        >
                            Create User
                        </button>
                    </form>
                </div>

                {/* User List */}
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 mb-6">
                        Users List
                    </h2>

                    {loading ? (
                        <div className="bg-white rounded-2xl p-8 text-center shadow">
                            <p className="text-slate-600 text-lg">Loading users...</p>
                        </div>
                    ) : users.length === 0 ? (
                        <div className="bg-white rounded-2xl p-8 text-center shadow">
                            <p className="text-slate-500">No users found.</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 gap-6">
                            {users.map((user) => (
                                <div
                                    key={user.id}
                                    className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 hover:shadow-2xl transition"
                                >
                                    {/* User Info */}
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-800">
                                                {user.name || "Untitled"}
                                            </h3>

                                            <p className="text-slate-600 mt-1">
                                                {user.email}
                                            </p>
                                        </div>

                                        <button
                                            onClick={() => handleDelete(user.id)}
                                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition"
                                        >
                                            Delete
                                        </button>
                                    </div>

                                    {/* Posts */}
                                    <div className="mt-5">
                                        <h4 className="font-semibold text-slate-700 mb-3">
                                            Posts
                                        </h4>

                                        {user.posts?.length ? (
                                            <div className="space-y-3">
                                                {user.posts.map((post) => (
                                                    <div
                                                        key={post.id}
                                                        className="bg-slate-100 rounded-xl p-4"
                                                    >
                                                        <p className="font-semibold text-slate-800">
                                                            {post.title}
                                                        </p>

                                                        <p className="text-sm text-slate-600 mt-1">
                                                            {post.content}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="bg-slate-100 rounded-xl p-4 text-sm text-slate-500">
                                                No posts available
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}