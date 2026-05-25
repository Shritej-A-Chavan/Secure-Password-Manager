"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Copy, Check, Pencil, Trash2 } from "lucide-react";
import { getPasswords } from "@/services/getPasswords.service";

interface Password {
  id: number;
  site: string;
  username: string;
  password: string;
  updatedAt: string;
}

export default function PasswordTable() {
  const [passwords, setPasswords] = useState<Password[]>([]);
  const [visibleId, setVisibleId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalEntries, setTotalEntries] = useState(0);

  const ITEMS_PER_PAGE = 5;

  useEffect(() => {
    fetchPasswords();
  }, [page]);

  const fetchPasswords = async () => {
    const data = await getPasswords(page, ITEMS_PER_PAGE);

    if (!data) return;

    setPasswords(data.content);
    setTotalPages(data.totalPages);
    setTotalEntries(data.totalElements);
  };

  useEffect(() => {
    if (!visibleId) return;

    const timer = setTimeout(() => {
      setVisibleId(null);
    }, 10000);

    return () => clearTimeout(timer);
  }, [visibleId]);

  const handleCopy = (password: string, id: number) => {
    navigator.clipboard.writeText(password);

    setCopiedId(id);

    setTimeout(() => {
      setCopiedId(null);
    }, 1500);
  };

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-medium text-white">Saved Passwords</h2>

        <span className="text-sm text-white/50">{totalEntries} entries</span>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-white/10 bg-white/5">
              <tr className="text-left text-sm text-white/50">
                <th className="px-6 py-4">Website</th>

                <th className="px-6 py-4">Username</th>

                <th className="px-6 py-4">Password</th>

                <th className="px-6 py-4">Updated</th>

                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {passwords.length > 0 ? (
                passwords.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/5 transition hover:bg-white/5"
                  >
                    <td className="px-6 py-4 text-white">{item.site}</td>

                    <td className="px-6 py-4 text-white/70">{item.username}</td>

                    <td className="px-6 py-4 font-mono text-cyan-300">
                      {visibleId === item.id ? item.password : "••••••••"}
                    </td>

                    <td className="px-6 py-4 text-white/50">
                      {new Date(item.updatedAt).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() =>
                            setVisibleId(visibleId === item.id ? null : item.id)
                          }
                          className="rounded-lg p-2 hover:bg-white/10"
                        >
                          {visibleId === item.id ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>

                        <button
                          onClick={() => handleCopy(item.password, item.id)}
                          className="rounded-lg p-2 hover:bg-white/10"
                        >
                          {copiedId === item.id ? (
                            <Check size={16} className="text-green-400" />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>

                        <button className="rounded-lg p-2 hover:bg-white/10">
                          <Pencil size={16} />
                        </button>

                        <button className="rounded-lg p-2 hover:bg-white/10">
                          <Trash2 size={16} className="text-red-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-white/50">
                    No passwords found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
          <button
            disabled={page === 0}
            onClick={() => setPage((prev) => prev - 1)}
            className="rounded-xl border border-white/10 px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-white/50">
            Page {page + 1} of {totalPages}
          </span>

          <button
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-xl border border-white/10 px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
