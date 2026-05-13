"use client";

import { useEffect, useState } from "react";

export default function PostsPage() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPosts();
    loadUsers();
  }, []);

  async function loadPosts() {
    setLoading(true);

    const response = await fetch("/api/posts");
    const data = await response.json();

    setPosts(data);
    setLoading(false);
  }

  async function loadUsers() {
    const response = await fetch("/api/users");
    const data = await response.json();

    setUsers(data);
  }

  async function handleCreate(event) {
    event.preventDefault();
    setError("");

    if (!title || !authorId) {
      setError("Title and author are required.");
      return;
    }

    const response = await fetch("/api/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        content,
        published,
        authorId,
      }),
    });

    if (!response.ok) {
      const body = await response.json();

      setError(body.error || "Failed to create post.");
      return;
    }

    setTitle("");
    setContent("");
    setPublished(false);
    setAuthorId("");

    loadPosts();
  }

  async function handleDelete(id) {
    await fetch(`/api/posts/${id}`, {
      method: "DELETE",
    });

    loadPosts();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-800">
            Post CRUD System
          </h1>

          <p className="text-slate-600 mt-2">Next.js + Prisma + PostgreSQL</p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-200 mb-10">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">
            Create New Post
          </h2>

          <form onSubmit={handleCreate} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Title *
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter post title"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Content
              </label>

              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write post content..."
                rows={5}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition resize-none"
              />
            </div>

            {/* Author */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Author *
              </label>

              <select
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
              >
                <option value="">Select author</option>

                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name || user.email}
                  </option>
                ))}
              </select>
            </div>

            {/* Published */}
            <div className="flex items-center gap-3">
              <input
                id="published"
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />

              <label
                htmlFor="published"
                className="text-sm font-medium text-slate-700"
              >
                Published Post
              </label>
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
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold transition duration-200"
            >
              Create Post
            </button>
          </form>
        </div>

        {/* Posts */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-slate-800">All Posts</h2>

            <span className="bg-slate-800 text-white text-sm px-4 py-2 rounded-full">
              {posts.length} Posts
            </span>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow">
              <p className="text-slate-600 text-lg">Loading posts...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow">
              <p className="text-slate-500">No posts available.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-3xl shadow-lg border border-slate-200 p-6 hover:shadow-2xl transition duration-300"
                >
                  {/* Top */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-800">
                        {post.title}
                      </h3>

                      <p className="text-slate-600 mt-3 leading-relaxed">
                        {post.content || "No content available"}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDelete(post.id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
                    >
                      Delete
                    </button>
                  </div>

                  {/* Footer */}
                  <div className="mt-6 border-t pt-4 space-y-2">
                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-slate-800">
                        Author:
                      </span>{" "}
                      {post.author?.name || post.author?.email}
                    </p>

                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-600">
                        <span className="font-semibold text-slate-800">
                          Status:
                        </span>
                      </p>

                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          post.published
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {post.published ? "Published" : "Draft"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
