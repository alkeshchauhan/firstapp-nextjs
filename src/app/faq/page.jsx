"use client";

import { useEffect, useState } from "react";

export default function FAQPage() {
  const [faqList, setFaqList] = useState([]);
  const [title, setTitle] = useState("");
  const [answer, setAnswer] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadFaqs();
  }, []);

  async function loadFaqs() {
    setLoading(true);

    const response = await fetch("/api/faq");
    const data = await response.json();

    setFaqList(data);
    setLoading(false);
  }

  async function handleCreate(event) {
    event.preventDefault();

    setError("");

    if (!title || !answer) {
      setError("All fields are required.");
      return;
    }

    const response = await fetch("/api/faq", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        answer,
      }),
    });

    if (!response.ok) {
      const body = await response.json();

      setError(body.error || "Failed to create FAQ.");
      return;
    }

    setTitle("");
    setAnswer("");

    loadFaqs();
  }

  async function handleDelete(id) {
    await fetch(`/api/faq/${id}`, {
      method: "DELETE",
    });

    loadFaqs();
  }

  const filteredFaqs = faqList.filter(
    (faq) =>
      faq.title?.toLowerCase().includes(search.toLowerCase()) ||
      faq.answer?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-800">FAQ Management</h1>

          <p className="text-slate-600 mt-2">
            Create and manage frequently asked questions
          </p>
        </div>

        {/* FAQ Form */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8 mb-10">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">
            Add New FAQ
          </h2>

          <form onSubmit={handleCreate} className="space-y-6">
            {/* Question */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Question *
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter FAQ question"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              />
            </div>

            {/* Answer */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Answer *
              </label>

              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Write FAQ answer..."
                rows={6}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition resize-none"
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
              className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold transition duration-200"
            >
              Create FAQ
            </button>
          </form>
        </div>

        {/* FAQ List */}
        <div>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            {/* Heading */}
            <h2 className="text-3xl font-bold text-slate-800">FAQ List</h2>

            {/* Search */}
            <input
              type="text"
              placeholder="Search FAQs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full md:w-96 rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
            />

            <span className="bg-slate-900 text-white px-4 py-2 rounded-full text-sm">
              {filteredFaqs.length} FAQs
            </span>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-lg border border-slate-200 p-10 text-center">
              <p className="text-slate-500 text-lg">No FAQs available.</p>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white rounded-3xl shadow-lg border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-900">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">
                      ID
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">
                      Question
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-white">
                      Answer
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-white">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredFaqs.map((faq , index) => (

                    <tr key={faq.id} className="hover:bg-slate-50 transition" >
                      <td className="px-6 py-4 text-sm text-slate-700 font-medium">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 font-medium">
                        {faq.title}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 font-medium">
                        {faq.answer}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => handleDelete(faq.id)}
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
