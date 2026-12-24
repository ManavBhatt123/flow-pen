import { useCallback, useEffect, useState } from "react";
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
  useAuth,
} from "@clerk/react";

import Editor from "./pages/Editor";

const API_URL =
  (import.meta.env.VITE_API_URL || "https://flow-pen.onrender.com")
    .replace(/\/+$/, "")
    .replace(/\/api$/, "") + "/api";

function BoardsDashboard({ onSelectBoard }) {
  const { getToken } = useAuth();

  const [boards, setBoards] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const [editingBoardId, setEditingBoardId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [savingRename, setSavingRename] = useState(false);
  const [deletingBoardId, setDeletingBoardId] = useState(null);
  const [boardToDelete, setBoardToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const fetchBoards = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(`${API_URL}/boards`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load boards.");
      }

      setBoards(result.data || []);
    } catch (err) {
      console.error("Fetch boards error:", err);
      setError(err.message || "Unable to load your boards.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    const timeoutId = window.setTimeout(fetchBoards, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetchBoards]);

  const handleCreateBoard = async () => {
    try {
      setCreating(true);
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(`${API_URL}/boards`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: "Untitled Board",
          nodes: [],
          edges: [],
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create board.");
      }

      await fetchBoards();
    } catch (err) {
      console.error("Create board error:", err);
      setError(err.message || "Unable to create your board.");
    } finally {
      setCreating(false);
    }
  };

  const handleOpenBoard = async (board) => {
    try {
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(`${API_URL}/boards/${board.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to open board.");
      }

      onSelectBoard(result.data);
    } catch (err) {
      console.error("Open board error:", err);
      setError(err.message || "Unable to open this board.");
    }
  };

  const startRename = (board) => {
    setEditingBoardId(board.id);
    setEditingTitle(board.title);
    setError("");
  };

  const cancelRename = () => {
    setEditingBoardId(null);
    setEditingTitle("");
  };

  const handleRenameBoard = async (boardId) => {
    const newTitle = editingTitle.trim();

    if (!newTitle) {
      setError("Board title cannot be empty.");
      return;
    }

    try {
      setSavingRename(true);
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(`${API_URL}/boards/${boardId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: newTitle,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to rename board.");
      }

      setBoards((currentBoards) =>
        currentBoards.map((board) =>
          board.id === boardId ? { ...board, ...result.data } : board,
        ),
      );

      cancelRename();
    } catch (err) {
      console.error("Rename board error:", err);
      setError(err.message || "Unable to rename this board.");
    } finally {
      setSavingRename(false);
    }
  };

  const filteredBoards = boards.filter((board) =>
    board.title.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const handleDeleteBoard = async () => {
    if (!boardToDelete) return;

    const board = boardToDelete;

    try {
      setDeletingBoardId(board.id);
      setDeleteError("");
      setError("");

      const token = await getToken();

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(`${API_URL}/boards/${board.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete board.");
      }

      setBoards((currentBoards) =>
        currentBoards.filter((currentBoard) => currentBoard.id !== board.id),
      );

      if (editingBoardId === board.id) {
        cancelRename();
      }
      setBoardToDelete(null);
    } catch (err) {
      console.error("Delete board error:", err);
      setDeleteError(err.message || "Unable to delete this board.");
    } finally {
      setDeletingBoardId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#080d1d] text-white">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-5 md:px-10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Flow Pen</h1>
          <p className="mt-1 text-sm text-slate-400">Your creative workspace</p>
        </div>

        <UserButton />
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12 md:px-10">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-semibold">My Boards</h2>
            <p className="mt-2 text-sm text-slate-400">
              Create and manage your ideas in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCreateBoard}
            disabled={creating}
            className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {creating ? "Creating..." : "+ Create New Board"}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
            <button
              type="button"
              onClick={fetchBoards}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-slate-400">
            Loading your boards...
          </div>
        ) : boards.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 px-6 py-20 text-center">
            <h3 className="text-xl font-semibold">No boards yet</h3>
            <p className="mt-2 text-sm text-slate-400">
              Start by creating your first Flow Pen board.
            </p>

            <button
              type="button"
              onClick={handleCreateBoard}
              disabled={creating}
              className="mt-6 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-700 disabled:opacity-60"
            >
              {creating ? "Creating..." : "Create your first board"}
            </button>
          </div>
        ) : (
          <>
            <div className="mb-6 max-w-md">
              <label
                htmlFor="board-search"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Search boards
              </label>
              <div className="relative">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="m16 16 4 4" />
                </svg>
                <input
                  id="board-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by board name..."
                  className="w-full rounded-xl border border-slate-700 bg-[#11182a] py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-500"
                />
              </div>
            </div>

            {filteredBoards.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-700 px-6 py-16 text-center">
                <h3 className="text-lg font-semibold text-slate-200">
                  No matching boards
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Try another board name or clear your search.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="mt-4 text-sm font-medium text-violet-400 transition hover:text-violet-300"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredBoards.map((board) => (
                  <article
                    key={board.id}
                    className="rounded-2xl border border-slate-800 bg-[#11182a] p-5 transition hover:border-violet-500/40"
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenBoard(board)}
                      className="group w-full text-left outline-none"
                    >
                      <div className="mb-5 flex h-32 items-center justify-center rounded-xl bg-[#1a2238] transition group-hover:bg-[#222d49]">
                        <span className="text-4xl text-violet-400">✎</span>
                      </div>

                      {editingBoardId === board.id ? (
                        <p className="truncate text-lg font-semibold">
                          {board.title}
                        </p>
                      ) : (
                        <h3 className="truncate text-lg font-semibold">
                          {board.title}
                        </h3>
                      )}

                      <p className="mt-2 text-xs text-slate-500">
                        Updated {new Date(board.updatedAt).toLocaleDateString()}
                      </p>

                      <p className="mt-4 text-xs font-medium text-violet-400">
                        Open board →
                      </p>
                    </button>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-800 pt-4">
                      {editingBoardId === board.id ? (
                        <div className="w-full space-y-3">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(event) =>
                              setEditingTitle(event.target.value)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                handleRenameBoard(board.id);
                              }

                              if (event.key === "Escape") {
                                cancelRename();
                              }
                            }}
                            maxLength={100}
                            autoFocus
                            disabled={savingRename}
                            placeholder="Enter board name"
                            className="w-full rounded-lg border border-slate-700 bg-[#080d1d] px-3 py-2 text-sm text-white outline-none focus:border-violet-500 disabled:opacity-60"
                          />

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleRenameBoard(board.id)}
                              disabled={savingRename}
                              className="flex-1 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold hover:bg-violet-700 disabled:opacity-60"
                            >
                              {savingRename ? "Saving..." : "Save"}
                            </button>

                            <button
                              type="button"
                              onClick={cancelRename}
                              disabled={savingRename}
                              className="flex-1 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 disabled:opacity-60"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startRename(board)}
                            disabled={deletingBoardId === board.id}
                            className="text-sm font-medium text-slate-400 transition hover:text-violet-400 disabled:opacity-50"
                          >
                            ✎ Rename board
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError("");
                              setBoardToDelete(board);
                            }}
                            disabled={deletingBoardId === board.id}
                            className="text-sm font-medium text-red-400 transition hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingBoardId === board.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {boardToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingBoardId) {
              setBoardToDelete(null);
              setDeleteError("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-board-title"
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#11182a] p-6 shadow-2xl"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 6h18M8 6V4h8v2m-11 0 1 14h12l1-14M10 11v5m4-5v5"
                />
              </svg>
            </div>

            <h2
              id="delete-board-title"
              className="text-xl font-semibold text-white"
            >
              Delete this board?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-200">
                “{boardToDelete.title}”
              </span>
              ? Its saved drawings and content will be permanently deleted. This
              action cannot be undone.
            </p>

            {deleteError && (
              <p
                className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300"
                role="alert"
              >
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setBoardToDelete(null);
                  setDeleteError("");
                }}
                disabled={Boolean(deletingBoardId)}
                className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteBoard}
                disabled={Boolean(deletingBoardId)}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingBoardId ? "Deleting..." : "Delete board"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function App() {
  const [selectedBoard, setSelectedBoard] = useState(null);

  return (
    <>
      <Show when="signed-out">
        <main className="flex min-h-screen items-center justify-center bg-[#080d1d] px-5 text-white">
          <div className="w-full max-w-md text-center">
            <h1 className="mb-3 text-4xl font-bold tracking-tight">Flow Pen</h1>

            <p className="mb-8 text-sm leading-6 text-slate-400">
              Think, draw, sketch and bring your ideas to life. Your creative
              workspace starts here.
            </p>

            <div className="flex flex-col gap-3">
              <SignUpButton mode="modal">
                <button
                  type="button"
                  className="w-full rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
                >
                  Create an account
                </button>
              </SignUpButton>

              <SignInButton mode="modal">
                <button
                  type="button"
                  className="w-full rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:bg-slate-800"
                >
                  Sign in
                </button>
              </SignInButton>
            </div>

            <p className="mt-8 text-xs text-slate-500">
              Your ideas deserve a space of their own.
            </p>
          </div>
        </main>
      </Show>

      <Show when="signed-in">
        {selectedBoard ? (
          <Editor
            key={selectedBoard.id}
            board={selectedBoard}
            onBack={() => setSelectedBoard(null)}
          />
        ) : (
          <BoardsDashboard onSelectBoard={setSelectedBoard} />
        )}
      </Show>
    </>
  );
}

export default App;
