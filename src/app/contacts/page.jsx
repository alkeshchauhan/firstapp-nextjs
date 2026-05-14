"use client";

import { useEffect, useState } from "react";

function parseVcf(text) {
  const normalized = String(text)
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");

  // Unfold folded lines (continuations start with space or tab)
  const rawLines = normalized.split("\n");
  const lines = [];
  for (const line of rawLines) {
    if (/^[ \t]/.test(line) && lines.length > 0) {
      lines[lines.length - 1] += line.slice(1);
      continue;
    }
    lines.push(line);
  }

  const contacts = [];
  let current = null;

  for (const line of lines) {
    const upper = line.toUpperCase();
    if (upper === "BEGIN:VCARD") {
      current = { name: "", phone: "", email: null };
      continue;
    }
    if (upper === "END:VCARD") {
      if (current) contacts.push(current);
      current = null;
      continue;
    }
    if (!current) continue;

    const idx = line.indexOf(":");
    if (idx === -1) continue;

    const key = line.slice(0, idx);
    const value = line.slice(idx + 1).trim();
    const field = key.split(";")[0].toUpperCase();

    if (field === "FN" && !current.name) current.name = value;

    if (field === "N" && !current.name) {
      // N:Last;First;Middle;Prefix;Suffix
      const parts = value.split(";").map((p) => p.trim());
      current.name = [parts[1], parts[0]].filter(Boolean).join(" ").trim();
    }

    if (field === "TEL" && !current.phone) {
      let phone = value;
      if (phone.toLowerCase().startsWith("tel:")) phone = phone.slice(4);
      current.phone = phone.replace(/[^\d+]/g, "");
    }

    if (field === "EMAIL" && !current.email) {
      let email = value;
      if (email.toLowerCase().startsWith("mailto:")) email = email.slice(7);
      current.email = email.trim() || null;
    }
  }

  return contacts
    .map((c) => ({
      name: String(c.name ?? "").trim(),
      phone: String(c.phone ?? "").trim(),
      email:
        c.email === undefined || c.email === null || c.email === ""
          ? null
          : String(c.email).trim(),
    }))
    .filter((c) => c.name !== "" || c.phone !== "" || c.email !== null)
    .map((c) => ({
      name: c.name !== "" ? c.name : c.phone !== "" ? c.phone : "Unknown",
      phone: c.phone,
      email: c.email,
    }));
}

function isContactPickerSupported() {
  return (
    typeof window !== "undefined" &&
    "ContactsManager" in window &&
    "contacts" in navigator &&
    typeof navigator.contacts?.select === "function" &&
    typeof navigator.contacts?.getProperties === "function"
  );
}

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [users, setUsers] = useState([]);
  const [authorId, setAuthorId] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    if (authorId) loadContacts(authorId);
  }, [authorId]);

  async function loadUsers() {
    setError("");

    const res = await fetch("/api/users");
    if (!res.ok) {
      setUsers([]);
      setError("Failed to load users.");
      return;
    }
    const data = await res.json();

    setUsers(data);
    if (!authorId && data?.length) setAuthorId(String(data[0].id));
  }

  async function loadContacts(nextAuthorId) {
    setLoading(true);
    setError("");

    const res = await fetch(`/api/contacts?authorId=${encodeURIComponent(nextAuthorId)}`);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setContacts([]);
      setError(body?.error || "Failed to load contacts.");
      setLoading(false);
      return;
    }
    const data = await res.json();

    setContacts(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  async function createContacts(items) {
    setError("");

    if (!authorId) {
      setError("Select user first.");
      return false;
    }

    const res = await fetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authorId: Number(authorId), contacts: items }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body?.error || "Failed to save contacts.");
      return false;
    }

    await loadContacts(authorId);
    return true;
  }

  async function handleAddManual(e) {
    e.preventDefault();
    if (!name && !phone && !email) {
      setError("Enter name/phone/email.");
      return;
    }

    const ok = await createContacts([
      {
        name,
        phone,
        email: email || null,
      },
    ]);

    if (!ok) return;
    setName("");
    setPhone("");
    setEmail("");
  }

  async function handleImportFromPhone() {
    setError("");

    if (!isContactPickerSupported()) {
      setError("Contact Picker not supported on this browser/device.");
      return;
    }

    if (!window.isSecureContext) {
      setError("Contact Picker needs HTTPS (secure context).");
      return;
    }

    setImporting(true);
    try {
      const supported = await navigator.contacts.getProperties();
      const props = ["name", "tel", "email"].filter((p) => supported.includes(p));
      const picked = await navigator.contacts.select(props, { multiple: true });

      const items = (picked || [])
        .map((c) => ({
          name: Array.isArray(c?.name) ? String(c.name[0] ?? "").trim() : "",
          phone: Array.isArray(c?.tel) ? String(c.tel[0] ?? "").trim() : "",
          email: Array.isArray(c?.email)
            ? String(c.email[0] ?? "").trim() || null
            : null,
        }))
        .filter((c) => c.name !== "" || c.phone !== "" || c.email !== null)
        .map((c) => ({
          name: c.name !== "" ? c.name : c.phone !== "" ? c.phone : "Unknown",
          phone: c.phone,
          email: c.email,
        }));

      if (items.length === 0) {
        setError("No contacts selected.");
        return;
      }

      await createContacts(items);
    } catch (e) {
      setError(e?.message || "Failed to import contacts.");
    } finally {
      setImporting(false);
    }
  }

  async function handleVcfUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = "";

    if (!file) return;

    setImporting(true);
    setError("");

    try {
      const text = await file.text();
      const items = parseVcf(text);

      if (items.length === 0) {
        setError("No contacts found in VCF.");
        return;
      }

      await createContacts(items);
    } catch (err) {
      setError(err?.message || "Failed to import VCF.");
    } finally {
      setImporting(false);
    }
  }

  async function handleDelete(id) {
    await fetch(`/api/contacts/${id}`, { method: "DELETE" });
    await loadContacts(authorId);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-slate-800">Contacts</h1>
          <p className="text-slate-600 mt-2">Import phone contacts and store in DB</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8 mb-10 space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Select User *
            </label>
            <select
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
            >
              <option value="">Choose user</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name || u.email}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col md:flex-row gap-3">
            <button
              type="button"
              onClick={handleImportFromPhone}
              disabled={importing}
              className="flex-1 bg-slate-900 disabled:bg-slate-400 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold transition duration-200"
              title="Android Chrome + HTTPS required for Contact Picker"
            >
              {importing ? "Importing..." : "Import from Phone"}
            </button>

            <label className="flex-1 bg-white border border-slate-300 hover:border-slate-400 text-slate-800 py-3 rounded-xl font-semibold transition duration-200 text-center cursor-pointer">
              Upload VCF (.vcf)
              <input
                type="file"
                accept=".vcf,text/vcard"
                onChange={handleVcfUpload}
                className="hidden"
                disabled={importing}
              />
            </label>
          </div>

          <div className="text-sm text-slate-600">
            <p>
              Note: Browser cannot auto-read “all contacts”. On Android Chrome (HTTPS),
              you can select multiple contacts. For iPhone or HTTP URL, export contacts
              as a `.vcf` file and upload.
            </p>
          </div>

          <form onSubmit={handleAddManual} className="grid md:grid-cols-3 gap-4">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email (optional)"
              className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            />

            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold transition duration-200"
              >
                Add Contact
              </button>
            </div>
          </form>

          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-bold text-slate-800">Saved Contacts</h2>
            <span className="bg-slate-900 text-white px-4 py-2 rounded-full text-sm">
              {contacts.length} Contacts
            </span>
          </div>

          {loading ? (
            <div className="bg-white rounded-2xl p-8 shadow text-center">
              <p className="text-slate-600 text-lg">Loading contacts...</p>
            </div>
          ) : contacts.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 shadow text-center">
              <p className="text-slate-500">No contacts found.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {contacts.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-3xl shadow-lg border border-slate-200 p-6 hover:shadow-2xl transition duration-300"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-800">
                        {c.name}
                      </h3>
                      <p className="text-slate-600 mt-2">{c.phone || "No phone"}</p>
                      {c.email ? (
                        <p className="text-slate-600 mt-1">{c.email}</p>
                      ) : null}
                    </div>

                    <button
                      onClick={() => handleDelete(c.id)}
                      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
                    >
                      Delete
                    </button>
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
