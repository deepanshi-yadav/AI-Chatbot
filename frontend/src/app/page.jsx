
import { useState, useEffect, useCallback, useRef } from "react";
import { io } from "socket.io-client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Sidebar from "./components/Sidebar.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API = `${API_URL}/api`;
const chatbots = ["General AI", "Health AI", "Study AI", "Career AI"];

export default function Home() {
  const [selectedBot, setSelectedBot] = useState("");
  const [conversationId, setConversationId] = useState("");
  const [conversations, setConversations] = useState([]);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const socketRef = useRef(null);

  // Load conversations
  const loadConversations = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      const response = await fetch(`${API}/chat/conversations`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to load conversations");
      }

      setConversations(data);
    } catch (err) {
      setError(err.message || "Unable to load conversations");
    }
  }, []);

  // Login check and initial conversations
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    let active = true;

    fetch(`${API}/chat/conversations`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/login";
          return null;
        }

        if (!response.ok) {
          throw new Error(data.message || "Unable to load conversations");
        }

        return data;
      })
      .then((data) => {
        if (active && data) {
          setConversations(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load conversations");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Socket connection
  useEffect(() => {
    if (!localStorage.getItem("token")) return;

    const socket = io(API_URL, {
      auth: {
        token: localStorage.getItem("token"),
      },
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    const handleConnect = () => {
      console.log("Socket connected:", socket.id);

      setError((previous) =>
        previous === "Connection lost. Reconnecting..." ||
        previous === "Unable to connect to the chat server."
          ? ""
          : previous
      );
    };

    const handleDisconnect = () => {
      setError("Connection lost. Reconnecting...");
    };

    const handleConnectError = (err) => {
      console.error("Socket connection error:", err.message);
      setError("Unable to connect to the chat server.");
    };

    const handleSocketError = (message) => {
      setError(message || "Socket connection error");
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("socketError", handleSocketError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("socketError", handleSocketError);

      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  // Join and leave conversation rooms
  useEffect(() => {
    const socket = socketRef.current;

    if (!socket || !conversationId) return;

    const joinRoom = () => {
      socket.emit("joinConversation", conversationId);
    };

    if (socket.connected) {
      joinRoom();
    }

    socket.on("connect", joinRoom);

    return () => {
      socket.emit("leaveConversation", conversationId);
      socket.off("connect", joinRoom);
    };
  }, [conversationId]);

  // Receive real-time messages
  useEffect(() => {
    const socket = socketRef.current;

    if (!socket || !conversationId) return;

    async function handleNewMessage() {
      const token = localStorage.getItem("token");

      try {
        const response = await fetch(
          `${API}/chat/messages/${conversationId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const data = await response.json();

        if (response.ok) {
          setMessages(data);
          loadConversations();
        }
      } catch (err) {
        console.error("Unable to refresh messages:", err);
      }
    }

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage);
    };
  }, [conversationId, loadConversations]);

  // Start a new chat
  function newChat() {
    setSelectedBot("");
    setConversationId("");
    setMessages([]);
    setMessage("");
    setError("");
  }

  // Select an assistant
  async function selectBot(bot) {
    if (!bot) return newChat();

    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setSelectedBot(bot);
    setConversationId("");
    setMessages([]);
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/chat/conversations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ chatbot: bot }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to create conversation");
      }

      setConversationId(data._id);
      await loadConversations();
    } catch (err) {
      setError(err.message || "Unable to create conversation");
    } finally {
      setLoading(false);
    }
  }

  // Open saved conversation
  async function openConversation(chat) {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    setSelectedBot(chat.chatbot);
    setConversationId(chat._id);
    setMessages([]);
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/chat/messages/${chat._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load chat history");
      }

      setMessages(data);
    } catch (err) {
      setError(err.message || "Unable to load chat history");
    } finally {
      setLoading(false);
    }
  }

  // Send message
  async function sendMessage() {
    if (!message.trim() || !conversationId || loading) return;

    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    const content = message.trim();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/chat/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ conversationId, content }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send message");
      }

      const historyResponse = await fetch(
        `${API}/chat/messages/${conversationId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const history = await historyResponse.json();

      if (!historyResponse.ok) {
        throw new Error("Unable to refresh messages");
      }

      setMessages(history);
      await loadConversations();
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to the server. Please try again."
          : err.message || "Unable to send message"
      );

      try {
        const response = await fetch(
          `${API}/chat/messages/${conversationId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const history = await response.json();

        if (response.ok) {
          setMessages(history);
        }
      } catch {
        // Keep original error
      }

      setMessage(content);
    } finally {
      setLoading(false);
    }
  }

  // Rename conversation
  async function renameConversation(id, title) {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API}/chat/conversations/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to rename conversation");
      }

      await loadConversations();
      return true;
    } catch (err) {
      setError(err.message || "Unable to rename conversation");
      return false;
    }
  }

  // Delete conversation
  async function deleteConversation(id) {
    if (!window.confirm("Are you sure you want to delete this chat?")) {
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API}/chat/conversations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete conversation");
      }

      if (conversationId === id) {
        newChat();
      }

      await loadConversations();
    } catch (err) {
      setError(err.message || "Unable to delete conversation");
    }
  }

  // Format AI responses
  function renderAIMessage(content) {
    return (
      <div className="markdown-content min-w-0 text-[15px] leading-7">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({ children }) => (
              <h1 className="mb-4 mt-6 text-2xl font-bold">{children}</h1>
            ),
            h2: ({ children }) => (
              <h2 className="mb-3 mt-6 text-xl font-bold">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="mb-2 mt-5 text-lg font-semibold">{children}</h3>
            ),
            p: ({ children }) => (
              <p className="mb-4 whitespace-pre-wrap">{children}</p>
            ),
            strong: ({ children }) => (
              <strong className="font-bold text-gray-950">{children}</strong>
            ),
            ul: ({ children }) => (
              <ul className="mb-4 ml-6 list-disc space-y-2">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="mb-4 ml-6 list-decimal space-y-2">{children}</ol>
            ),
            li: ({ children }) => <li className="pl-1">{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="my-4 border-l-4 border-gray-300 pl-4 text-gray-600">
                {children}
              </blockquote>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 underline hover:text-blue-800"
              >
                {children}
              </a>
            ),
            code: ({ className, children }) => (
              <code
                className={
                  className
                    ? "block overflow-x-auto font-mono text-sm text-gray-100"
                    : "rounded bg-gray-100 px-1.5 py-0.5 font-mono text-sm text-red-600"
                }
              >
                {children}
              </code>
            ),
            pre: ({ children }) => (
              <pre className="my-4 overflow-x-auto rounded-xl bg-gray-900 p-4 text-sm text-white">
                {children}
              </pre>
            ),
            table: ({ children }) => (
              <div className="my-4 w-full max-w-full overflow-x-auto">
                <table className="min-w-[520px] border-collapse text-left text-sm">
                  {children}
                </table>
              </div>
            ),
            th: ({ children }) => (
              <th className="border border-gray-300 bg-gray-100 px-3 py-2 font-semibold">
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className="border border-gray-300 px-3 py-2">{children}</td>
            ),
            hr: () => <hr className="my-5 border-gray-300" />,
          }}
        >
          {content || ""}
        </ReactMarkdown>
      </div>
    );
  }

  return (
    <main className="relative flex h-[100dvh] overflow-hidden bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {isSidebarOpen && (
        <button
          type="button"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Close sidebar"
          className="fixed inset-0 z-[60] bg-black md:hidden"
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-[70] h-[100dvh] w-72 max-w-[85vw]
          transition-transform duration-200
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}
          md:relative md:z-auto md:h-screen md:w-64 md:max-w-none
          md:translate-x-0
        `}
      >
        <Sidebar
          onSelect={(bot) => {
            selectBot(bot);
            setIsSidebarOpen(false);
          }}
          conversations={conversations}
          onOpenConversation={(chat) => {
            openConversation(chat);
            setIsSidebarOpen(false);
          }}
          onNewChat={() => {
            newChat();
            setIsSidebarOpen(false);
          }}
          activeConversation={conversationId}
          onRenameConversation={renameConversation}
          onDeleteConversation={deleteConversation}
        />
      </div>

      {/* Mobile header */}
      <div className="fixed left-0 right-0 top-0 z-30 flex h-14 items-center gap-3 border-b bg-white px-4 md:hidden">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="rounded-lg p-2 text-xl hover:bg-gray-100"
          aria-label="Open sidebar"
        >
          ☰
        </button>

        <h2 className="font-semibold">{selectedBot || "AI Chatbot"}</h2>
      </div>

      {/* Main chat section */}
      <section className="mt-14 flex h-[calc(100dvh-3.5rem)] min-w-0 flex-1 flex-col overflow-hidden p-3 md:mt-0 md:h-screen md:p-8">
        {error && !selectedBot && (
          <p className="mx-auto mb-3 w-full max-w-3xl rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {!selectedBot ? (
          <div className="pt-10 text-center md:pt-20">
            <h1 className="mb-3 text-2xl font-bold md:text-3xl">
              Welcome to AI Chatbot
            </h1>

            <p className="mb-8 text-sm text-gray-600 md:text-base">
              Choose an assistant to get started.
            </p>

            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {chatbots.map((bot) => (
                <button
                  key={bot}
                  onClick={() => selectBot(bot)}
                  disabled={loading}
                  className="rounded-xl border bg-white p-5 shadow-sm hover:bg-blue-50 disabled:opacity-50 md:p-6"
                >
                  <h2 className="font-bold">{bot}</h2>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto flex h-full w-full max-w-3xl min-w-0 flex-col">
            <h1 className="shrink-0 border-b pb-3 text-lg font-semibold md:pb-4 md:text-xl">
              {selectedBot}
            </h1>

            {/* Messages */}
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overflow-x-hidden py-4 md:py-6">
              {!messages.length && !loading && (
                <h2 className="mt-20 text-center text-xl font-semibold text-gray-700 md:text-2xl">
                  What can I help you with?
                </h2>
              )}

              {messages.map((msg, index) => (
                <div
                  key={msg._id || index}
                  className={`flex min-w-0 ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.sender === "user" ? (
                    <div className="max-w-[90%] break-words rounded-2xl bg-gray-200 px-4 py-3 text-gray-900 md:max-w-[85%] md:px-5">
                      <p className="whitespace-pre-wrap break-words">
                        {msg.content}
                      </p>
                    </div>
                  ) : (
                    <div className="w-full min-w-0 overflow-hidden text-gray-900">
                      {renderAIMessage(msg.content)}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-gray-500" />
                  AI is thinking...
                </div>
              )}

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}
            </div>

            {/* Message input */}
            <div className="flex shrink-0 items-center gap-2 rounded-2xl border bg-white p-2 shadow-sm md:gap-3 md:p-3">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && !e.shiftKey && sendMessage()
                }
                placeholder="Message..."
                className="min-w-0 flex-1 bg-transparent p-2 text-sm outline-none md:text-base"
              />

              <button
                onClick={sendMessage}
                disabled={loading || !conversationId || !message.trim()}
                className="shrink-0 rounded-xl bg-gray-900 px-4 py-3 text-sm text-white hover:bg-gray-700 disabled:opacity-50 md:px-5 md:text-base"
              >
                Send
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
