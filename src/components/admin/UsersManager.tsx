"use client";

import React, { useState } from "react";
import Image from "next/image";
import { UserPlus, Shield, User, UserCheck, Loader2, Key } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string | null;
  bio?: string | null;
  createdAt: Date | string;
  _count: { posts: number };
}

export function UsersManager({ initialUsers }: { initialUsers: UserItem[] }) {
  const { success, error } = useToast();
  const [users, setUsers] = useState<UserItem[]>(initialUsers);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("AUTHOR");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [targetUser, setTargetUser] = useState<UserItem | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUser || newPassword.length < 6) {
      error("Password must be at least 6 characters.");
      return;
    }
    setUpdatingPassword(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: targetUser.id, password: newPassword }),
      });
      if (!res.ok) throw new Error("Failed to update password");
      success(`Password updated successfully for ${targetUser.name}!`);
      setShowPasswordModal(false);
      setNewPassword("");
      setTargetUser(null);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to update password.");
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleRoleChange = async (id: string, newRole: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, role: newRole }),
      });
      if (!res.ok) throw new Error("Permission error or failed update");

      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, role: newRole } : u))
      );
      success("Staff role updated successfully!");
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to update role. Requires Admin permissions.");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          bio: bio.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Creation failed");

      setUsers((prev) => [...prev, { ...data.user, _count: { posts: 0 } }]);
      setShowModal(false);
      setName("");
      setEmail("");
      setPassword("");
      setBio("");
      success(`User ${data.user.name} created!`);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to create user");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-semibold">
          {users.length} Registered Editorial Staff & Contributors
        </span>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs transition-colors shadow flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Staff Member</span>
        </button>
      </div>

      {/* Users Table */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase tracking-wider font-semibold">
            <tr>
              <th className="p-4">Author Profile</th>
              <th className="p-4">Email</th>
              <th className="p-4">Permissions Role</th>
              <th className="p-4">Authored Dispatches</th>
              <th className="p-4 text-right">Change Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                <td className="p-4 flex items-center gap-3">
                  <div className="relative w-8 h-8 rounded-full overflow-hidden bg-muted shrink-0">
                    {u.avatar ? (
                      <Image src={u.avatar} alt={u.name} fill className="object-cover" />
                    ) : (
                      <User className="w-4 h-4 m-2 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <span className="font-bold text-foreground text-sm block">{u.name}</span>
                    <span className="text-[11px] text-muted-foreground line-clamp-1 max-w-xs">{u.bio || "Staff contributor"}</span>
                  </div>
                </td>
                <td className="p-4 font-mono text-muted-foreground">{u.email}</td>
                <td className="p-4">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      u.role === "ADMIN"
                        ? "bg-accent/10 text-accent"
                        : u.role === "EDITOR"
                        ? "bg-blue-500/10 text-blue-600"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="p-4 font-mono font-bold">{u._count.posts} posts</td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setTargetUser(u);
                        setNewPassword("");
                        setShowPasswordModal(true);
                      }}
                      className="px-2 py-1 rounded-lg border border-border bg-muted/60 hover:bg-accent/10 hover:text-accent text-[11px] font-semibold flex items-center gap-1 transition-colors"
                      title="Set New Password"
                    >
                      <Key className="w-3 h-3" /> Password
                    </button>
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-border bg-background text-xs font-semibold focus:outline-none"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="EDITOR">EDITOR</option>
                      <option value="AUTHOR">AUTHOR</option>
                    </select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="font-serif font-bold text-lg text-foreground">
              Add Staff Member / Author
            </h3>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rostova"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@seonewsroom.com"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Initial Password *
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Role Permissions
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs"
                >
                  <option value="AUTHOR">Author (Write & draft own posts)</option>
                  <option value="EDITOR">Editor (Publish & moderate comments)</option>
                  <option value="ADMIN">Admin (Full administrative governance)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Bio / Editorial Focus
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Lead researcher covering AI search citations..."
                  className="w-full p-2.5 rounded-xl border border-border bg-background text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover"
                >
                  {saving ? "Creating..." : "Save User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {showPasswordModal && targetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 max-w-sm w-full space-y-4 shadow-2xl">
            <div>
              <h3 className="font-serif font-bold text-lg text-foreground flex items-center gap-1.5">
                <Key className="w-4 h-4 text-accent" /> Change Password
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Update login credentials for <span className="font-semibold text-foreground">{targetUser.name}</span> ({targetUser.email})
              </p>
            </div>

            <form onSubmit={handlePasswordUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  New Secure Password *
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  required
                  minLength={6}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setTargetUser(null);
                    setNewPassword("");
                  }}
                  className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingPassword || newPassword.length < 6}
                  className="px-5 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover disabled:opacity-50"
                >
                  {updatingPassword ? "Updating..." : "Set Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
