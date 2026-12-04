
import { useState, useSyncExternalStore, useMemo } from "react";

const chatbots = ["General AI", "Health AI", "Study AI", "Career AI"];

const subscribe = (callback) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

const getUser = () => localStorage.getItem("user") || "";
const getServerUser = () => "";

export default function Sidebar({
  onSelect,
  conversations = [],
  onOpenConversation,
  onNewChat,
  activeConversation,
  onRenameConversation,
  onDeleteConversation,
}) {
  const [menuId, setMenuId] = useState("");
  const [editingId, setEditingId] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const savedUser = useSyncExternalStore(
    subscribe,
    getUser,
    getServerUser
  );

  const user = useMemo(() => {
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  }, [savedUser]);

  const userName = user?.name || user?.username || "User";
  const userEmail = user?.email || "";
  const initial = userName.charAt(0).toUpperCase();

  const filteredConversations = conversations.filter((chat) =>
    `${chat.title || "New Chat"} ${chat.chatbot}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  function startRename(chat) {
    setEditingId(chat._id);
    setNewTitle(chat.title || "");
    setMenuId("");
  }

  async function saveRename(id) {
    if (!newTitle.trim()) return;

    if (await onRenameConversation(id, newTitle.trim())) {
      setEditingId("");
      setNewTitle("");
    }
  }

  function logout() {
    if (!window.confirm("Are you sure you want to logout?")) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }

  return (
    <aside className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden bg-gray-900 p-5 text-white">

      {/* Header */}
      <h2 className="mb-5 shrink-0 text-xl font-bold">
        AI Chatbot
      </h2>

      {/* Search */}
      <button
        onClick={() => {
          setSearchOpen(!searchOpen);
          setSearchTerm("");
        }}
        className="mb-2 w-full shrink-0 rounded-lg p-3 text-left hover:bg-gray-700"
      >
        🔍 Search chats
      </button>

      {searchOpen && (
        <input
          autoFocus
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search your chats..."
          className="mb-3 w-full shrink-0 rounded-lg border border-gray-600 bg-gray-800 p-3 text-sm text-white outline-none"
        />
      )}

      {/* New Chat */}
      <button
        onClick={onNewChat}
        className="mb-4 w-full shrink-0 rounded-lg bg-gray-700 p-3 text-left hover:bg-gray-600"
      >
        + New Chat
      </button>

      {/* AI Assistants */}
      <h3 className="mb-2 shrink-0 text-sm text-gray-400">
        AI Assistants
      </h3>

      <div className="shrink-0">
        {chatbots.map((bot) => (
          <button
            key={bot}
            onClick={() => onSelect(bot)}
            className="mb-1 w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-700"
          >
            {bot}
          </button>
        ))}
      </div>

      {/* Chat History */}
      <div className="mt-3 flex min-h-0 flex-1 flex-col overflow-hidden border-t border-gray-700 pt-3">
        <h3 className="mb-2 shrink-0 text-sm text-gray-400">
          Chat History
        </h3>

        <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain pr-1">
          {!filteredConversations.length ? (
            <p className="p-2 text-sm text-gray-500">
              {searchTerm
                ? "No matching chats found"
                : "No conversations yet"}
            </p>
          ) : (
            filteredConversations.map((chat) => (
              <div
                key={chat._id}
                className={`relative rounded-lg ${
                  activeConversation === chat._id
                    ? "bg-gray-700"
                    : "hover:bg-gray-700"
                }`}
              >
                {editingId === chat._id ? (
                  <div className="p-2">
                    <input
                      autoFocus
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && saveRename(chat._id)
                      }
                      className="w-full rounded bg-gray-600 p-2 text-sm text-white outline-none"
                    />

                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => saveRename(chat._id)}
                        className="text-xs text-green-400"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => setEditingId("")}
                        className="text-xs text-gray-400"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center">
                    <button
                      onClick={() => onOpenConversation(chat)}
                      className="min-w-0 flex-1 p-2.5 text-left text-sm"
                    >
                      <p className="truncate font-medium">
                        {chat.title || "New Chat"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {chat.chatbot}
                      </p>
                    </button>

                    <button
                      onClick={() =>
                        setMenuId(menuId === chat._id ? "" : chat._id)
                      }
                      className="px-2 text-lg text-gray-300 hover:text-white"
                    >
                      ⋯
                    </button>
                  </div>
                )}

                {menuId === chat._id && (
                  <div className="absolute right-2 top-10 z-10 w-32 rounded-lg border border-gray-600 bg-gray-800 p-1 shadow-lg">
                    <button
                      onClick={() => startRename(chat)}
                      className="w-full rounded p-2 text-left text-sm hover:bg-gray-700"
                    >
                      Rename
                    </button>

                    <button
                      onClick={() => {
                        setMenuId("");
                        onDeleteConversation(chat._id);
                      }}
                      className="w-full rounded p-2 text-left text-sm text-red-400 hover:bg-gray-700"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* User Profile and Logout */}
      <div className="mt-3 shrink-0 border-t border-gray-700 pt-3">
        <div className="flex min-w-0 items-center gap-3 rounded-lg p-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-lg font-bold">
            {initial}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {userName}
            </p>

            <p className="truncate text-xs text-gray-400">
              {userEmail || "Logged in"}
            </p>
          </div>

          <button
            onClick={logout}
            title="Logout"
            className="shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-700 hover:text-white"
          >
            ↪
          </button>
        </div>
      </div>
    </aside>
  );
}
