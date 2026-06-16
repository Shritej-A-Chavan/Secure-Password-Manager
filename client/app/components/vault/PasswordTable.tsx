"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff, Copy, Check, Pencil, Trash2 } from "lucide-react";

import { getPasswords } from "@/services/getPasswords.service";
import { useVaultStore } from "@/store/vault.store";
import { toast } from "sonner";
import AddPasswordModal from "../password/AddPasswordModal";
import { deletePassword } from "@/services/deletePassword.service";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

interface Password {
  id: number;
  site: string;
  username: string;
  password: string;
  updatedAt: string;
}

interface PasswordResponse {
  content: Password[];
  totalPages: number;
  totalElements: number;
}

interface PasswordTableProps {
  search: string;
}

export default function PasswordTable({ search }: PasswordTableProps) {
  const vaultKey = useVaultStore((state) => state.vaultKey);

  const [decryptedPasswords, setDecryptedPasswords] = useState<
    Record<number, string>
  >({});

  const [visibleId, setVisibleId] = useState<number | null>(null);

  const [copiedId, setCopiedId] = useState<number | null>(null);

  const [page, setPage] = useState(0);

  const [editModalOpen, setEditModalOpen] = useState(false);

  const [selectedPassword, setSelectedPassword] = useState<Password | null>(
    null
  );

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const ITEMS_PER_PAGE = 5;

  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery<PasswordResponse>({
    queryKey: ["passwords", page, search],
    queryFn: () => getPasswords(page, ITEMS_PER_PAGE, search),
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const deleteMutation = useMutation({
    mutationFn: deletePassword,

    onSuccess: () => {
      toast.success("Password deleted");

      queryClient.invalidateQueries({
        queryKey: ["passwords"],
      });
    },

    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to delete password"
      );
    },
  });

  const passwords: Password[] = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalEntries = data?.totalElements ?? 0;

  const decryptPassword = async (item: Password) => {
    try {
      if (!vaultKey) {
        return toast.error("Vault is locked");
      }

      const combined = Uint8Array.from(atob(item.password), (c) =>
        c.charCodeAt(0)
      );

      const iv = combined.slice(0, 12);

      const encrypted = combined.slice(12);

      const decryptedBuffer = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv,
        },
        vaultKey,
        encrypted
      );

      const decryptedPassword = new TextDecoder().decode(decryptedBuffer);

      setDecryptedPasswords((prev) => ({
        ...prev,
        [item.id]: decryptedPassword,
      }));

      setVisibleId(item.id);
    } catch (error) {
      console.error(error);
      toast.error("Failed to decrypt password");
    }
  };

  useEffect(() => {
    setPage(0);
  }, [search]);

  useEffect(() => {
    if (!visibleId) return;

    const timer = setTimeout(() => {
      setVisibleId(null);
    }, 10000);

    return () => clearTimeout(timer);
  }, [visibleId]);

  const maskPassword = (encrypted?: string) => {
    if (!encrypted) return "••••••••";

    if (encrypted.length <= 4) return encrypted;

    return encrypted.slice(0, 2) + "****" + encrypted.slice(-2);
  };

  const handleCopy = (id: number) => {
    const password = decryptedPasswords[id];

    if (!password) {
      return toast.error("Reveal password first");
    }

    navigator.clipboard.writeText(password);

    setCopiedId(id);

    setTimeout(() => {
      setCopiedId(null);
    }, 1500);

    toast.success("Password copied");
  };

  const handleEdit = async (item: Password) => {
    try {
      if (!vaultKey) {
        return toast.error("Vault is locked");
      }

      const combined = Uint8Array.from(atob(item.password), (c) =>
        c.charCodeAt(0)
      );

      const iv = combined.slice(0, 12);

      const encrypted = combined.slice(12);

      const decryptedBuffer = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv,
        },
        vaultKey,
        encrypted
      );

      const decryptedPassword = new TextDecoder().decode(decryptedBuffer);

      setSelectedPassword({
        ...item,
        password: decryptedPassword,
      });

      setEditModalOpen(true);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load password");
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this password?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await deleteMutation.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
        Loading passwords...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
        Failed to load passwords.
      </div>
    );
  }

  if (passwords.length === 0) {
    return (
      <div className="rounded-xl border p-8 text-center">
        <h3 className="font-semibold">
          {search ? "No matching passwords found" : "No passwords found"}
        </h3>

        <p className="mt-2 text-sm text-muted-foreground">
          {search
            ? `No results found for "${search}"`
            : "Add your first password to get started."}
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-medium text-white">Saved Passwords</h2>

        <span className="text-sm text-white/50">{totalEntries} entries</span>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <thead className="border-b border-white/10 bg-white/5">
              <tr className="text-left text-sm text-white/50">
                <th className="w-[15%] px-6 py-4">Website</th>

                <th className="w-[28%] px-6 py-4">Username</th>

                <th className="w-[30%] px-6 py-4">Password</th>

                <th className="w-[12%] px-6 py-4">Updated</th>

                <th className="w-[180px] px-6 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {passwords.length > 0 ? (
                passwords.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-white/5 hover:bg-white/5 transition"
                  >
                    <td className="px-6 py-4 text-white break-words">
                      {item.site}
                    </td>

                    <td className="px-6 py-4 text-white/70 break-words">
                      {item.username}
                    </td>

                    <td className="px-6 py-4">
                      <div
                        className="
                  min-h-[24px]
                  font-mono
                  text-cyan-300
                  whitespace-normal
                  break-all
                "
                      >
                        {visibleId === item.id
                          ? decryptedPasswords[item.id]
                          : maskPassword(item.password)}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-white/50 whitespace-nowrap">
                      {new Date(item.updatedAt).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (visibleId === item.id) {
                              setVisibleId(null);
                              return;
                            }

                            decryptPassword(item);
                          }}
                          className="rounded-lg p-2 hover:bg-white/10"
                        >
                          {visibleId === item.id ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>

                        <button
                          onClick={() => handleCopy(item.id)}
                          className="rounded-lg p-2 hover:bg-white/10"
                        >
                          {copiedId === item.id ? (
                            <Check size={16} className="text-green-400" />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>

                        <button
                          onClick={() => handleEdit(item)}
                          className="rounded-lg p-2 hover:bg-white/10"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deletingId === item.id}
                          className="
                            rounded-lg
                            p-2
                            hover:bg-white/10
                            disabled:opacity-50
                           "
                        >
                          <Trash2 size={16} className="text-red-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-white/50">
                    {search
                      ? `No results found for "${search}"`
                      : "No passwords found"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-6 py-2">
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

      <AddPasswordModal
        open={editModalOpen}
        onOpenChange={(open) => {
          setEditModalOpen(open);

          if (!open) {
            setSelectedPassword(null);
          }
        }}
        mode="edit"
        id={selectedPassword?.id}
        site={selectedPassword?.site}
        username={selectedPassword?.username}
        password={selectedPassword?.password}
        onSuccess={async () => {
          await queryClient.invalidateQueries({
            queryKey: ["passwords"],
          });

          await queryClient.refetchQueries({
            queryKey: ["passwords"],
          });
        }}
      />
    </section>
  );
}
