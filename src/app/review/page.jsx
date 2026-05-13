"use client";

import { useEffect, useState } from "react";

export default function ReviewPage() {
  const [reviews, setReviews] = useState([]);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);

  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(5);
  const [userId, setUserId] = useState("");
  const [postId, setPostId] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  useEffect(() => {
    loadReviews();
    loadUsers();
    loadPosts();
  }, []);

  async function loadReviews() {
    setLoading(true);

    const response = await fetch("/api/review");
    const data = await response.json();

    setReviews(data);
    setLoading(false);
  }

  async function loadUsers() {
    const response = await fetch("/api/users");
    const data = await response.json();

    setUsers(data);
  }

  async function loadPosts() {
    const response = await fetch("/api/posts");
    const data = await response.json();

    setPosts(data);
  }

  async function handleCreate(event) {
    event.preventDefault();

    setError("");

    if (!message || !userId || !postId) {
      setError("All fields are required.");
      return;
    }

    const response = await fetch("/api/review", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        rating,
        userId: Number(userId),
        postId: Number(postId),
      }),
    });

    if (!response.ok) {
      const body = await response.json();

      setError(body.error || "Failed to create review.");
      return;
    }

    setMessage("");
    setRating(5);
    setUserId("");
    setPostId("");

    loadReviews();
  }

  async function handleDelete(id) {
    await fetch(`/api/review/${id}`, {
      method: "DELETE",
    });

    loadReviews();
  }
  
  const filteredReviews = reviews.filter(
    (review) =>
      review.message?.toLowerCase().includes(search.toLowerCase()) ||
      review.post?.title?.toLowerCase().includes(search.toLowerCase()) ||
      review.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      review.user?.email?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-800">
            Review Management
          </h1>

          <p className="text-slate-600 mt-2">Next.js + Prisma + PostgreSQL</p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8 mb-10">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">
            Add New Review
          </h2>

          <form onSubmit={handleCreate} className="space-y-6">
            {/* Message */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Review Message *
              </label>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your review..."
                rows={5}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition resize-none"
              />
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Rating *
              </label>

              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              >
                <option value={1}>1 Star</option>
                <option value={2}>2 Stars</option>
                <option value={3}>3 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={5}>5 Stars</option>
              </select>
            </div>

            {/* User */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Select User *
              </label>

              <select
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              >
                <option value="">Choose user</option>

                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name || user.email}
                  </option>
                ))}
              </select>
            </div>

            {/* Post */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Select Post *
              </label>

              <select
                value={postId}
                onChange={(e) => setPostId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              >
                <option value="">Choose post</option>

                {posts.map((post) => (
                  <option key={post.id} value={post.id}>
                    {post.title}
                  </option>
                ))}
              </select>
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
              Create Review
            </button>
          </form>
        </div>

        {/* Reviews List */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="mb-6">
              <input
                type="text"
                placeholder="Search reviews..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full md:w-80 rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white shadow-sm"
              />
            </div>
            <h2 className="text-3xl font-bold text-slate-800">All Reviews</h2>

            <span className="bg-slate-800 text-white px-4 py-2 rounded-full text-sm">
              {reviews.length} Reviews
            </span>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl p-8 shadow text-center">
              <p className="text-slate-600 text-lg">Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 shadow text-center">
              <p className="text-slate-500">No reviews found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white rounded-3xl shadow-lg border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200">
                {/* Table Head */}
                <thead className="bg-slate-900">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">
                      ID
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">
                      Post
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">
                      Review Message
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">
                      User
                    </th>

                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">
                      Rating
                    </th>

                    <th className="px-6 py-4 text-center text-sm font-semibold text-white">
                      Action
                    </th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-slate-200">
                  {filteredReviews.map((review, index) => (
                    <tr
                      key={review.id}
                      className="hover:bg-slate-50 transition"
                    >
                      {/* ID */}
                      <td className="px-6 py-4 text-sm text-slate-700 font-medium">
                        {index + 1}
                      </td>

                      {/* Post */}
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800">
                          {review.post?.title}
                        </div>
                      </td>

                      {/* Message */}
                      <td className="px-6 py-4">
                        <p className="text-sm text-slate-600 line-clamp-2">
                          {review.message}
                        </p>
                      </td>

                      {/* User */}
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-700">
                          {review.author?.name || review.author?.email}
                        </div>
                      </td>

                      {/* Rating */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-yellow-500">
                          {"⭐".repeat(review.rating)}
                        </div>
                      </td>

                      {/* Action */}
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleDelete(review.id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
