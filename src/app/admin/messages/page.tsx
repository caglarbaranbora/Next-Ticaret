"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  MessageSquare,
  Send,
  Reply,
  Archive,
  Trash2,
  Search,
  Plus,
  User,
  Clock,
} from "lucide-react";

interface Message {
  id: string;
  subject: string;
  content: string;
  type: "contact" | "complaint" | "support" | "general";
  status: "unread" | "read" | "replied" | "archived";
  priority: "low" | "medium" | "high";
  sender: {
    id?: string;
    name: string;
    email: string;
  };
  replies: Array<{
    id: string;
    content: string;
    isAdmin: boolean;
    createdAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread" | "priority">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [showNewMessage, setShowNewMessage] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/messages");
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error("Failed to fetch messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendReply = async () => {
    if (!selectedMessage || !replyContent.trim()) return;

    try {
      const res = await fetch(
        `/api/admin/messages/${selectedMessage.id}/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: replyContent }),
        }
      );

      if (res.ok) {
        const updatedMessage = await res.json();
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === selectedMessage.id ? updatedMessage : msg
          )
        );
        setSelectedMessage(updatedMessage);
        setReplyContent("");
      }
    } catch (error) {
      console.error("Failed to send reply:", error);
    }
  };

  const updateMessageStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/messages/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === id ? { ...msg, status: status as any } : msg
          )
        );
      }
    } catch (error) {
      console.error("Failed to update message status:", error);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "complaint":
        return "bg-red-100 text-red-800";
      case "support":
        return "bg-blue-100 text-blue-800";
      case "contact":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredMessages = messages.filter((message) => {
    const matchesFilter = (() => {
      if (filter === "unread") return message.status === "unread";
      if (filter === "priority") return message.priority === "high";
      return true;
    })();

    const matchesSearch =
      searchQuery === "" ||
      message.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      message.sender.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      message.sender.email.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: messages.length,
    unread: messages.filter((m) => m.status === "unread").length,
    priority: messages.filter((m) => m.priority === "high").length,
    replied: messages.filter((m) => m.status === "replied").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mesajlar</h1>
          <p className="text-gray-600">
            Müşteri mesajları ve iletişim yönetimi
          </p>
        </div>
        <Dialog open={showNewMessage} onOpenChange={setShowNewMessage}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Yeni Mesaj
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yeni Mesaj Gönder</DialogTitle>
            </DialogHeader>
            {/* New message form would go here */}
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Mesaj</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Okunmamış</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats.unread}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Yüksek Öncelik
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {stats.priority}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Yanıtlandı</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.replied}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Mesaj, gönderen ismi veya email arayın..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Tabs value={filter} onValueChange={(value: any) => setFilter(value)}>
          <TabsList>
            <TabsTrigger value="all">Tümü ({stats.total})</TabsTrigger>
            <TabsTrigger value="unread">Okunmamış ({stats.unread})</TabsTrigger>
            <TabsTrigger value="priority">
              Öncelikli ({stats.priority})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Messages List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Messages List */}
        <div className="space-y-4">
          {filteredMessages.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Mesaj bulunamadı</p>
              </CardContent>
            </Card>
          ) : (
            filteredMessages.map((message) => (
              <Card
                key={message.id}
                className={`cursor-pointer transition-colors hover:shadow-md ${
                  selectedMessage?.id === message.id
                    ? "ring-2 ring-blue-500"
                    : ""
                } ${
                  message.status === "unread"
                    ? "border-blue-200 bg-blue-50/30"
                    : ""
                }`}
                onClick={() => {
                  setSelectedMessage(message);
                  if (message.status === "unread") {
                    updateMessageStatus(message.id, "read");
                  }
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="font-medium text-sm">
                        {message.sender.name}
                      </span>
                      {message.status === "unread" && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Badge
                        variant="secondary"
                        className={getTypeColor(message.type)}
                      >
                        {message.type.toUpperCase()}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className={getPriorityColor(message.priority)}
                      >
                        {message.priority.toUpperCase()}
                      </Badge>
                    </div>
                  </div>

                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-1">
                    {message.subject}
                  </h3>

                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                    {message.content}
                  </p>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{message.sender.email}</span>
                    <div className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {new Date(message.createdAt).toLocaleDateString("tr-TR")}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Message Detail */}
        <div className="sticky top-6">
          {selectedMessage ? (
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {selectedMessage.subject}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">
                      {selectedMessage.sender.name} &lt;
                      {selectedMessage.sender.email}&gt;
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        updateMessageStatus(selectedMessage.id, "archived")
                      }
                    >
                      <Archive className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Original Message */}
                <div className="p-4 bg-gray-50 rounded">
                  <p className="text-sm">{selectedMessage.content}</p>
                  <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
                    <span>
                      Gönderilme:{" "}
                      {new Date(selectedMessage.createdAt).toLocaleString(
                        "tr-TR"
                      )}
                    </span>
                  </div>
                </div>

                {/* Replies */}
                {selectedMessage.replies.map((reply) => (
                  <div
                    key={reply.id}
                    className={`p-4 rounded ${
                      reply.isAdmin
                        ? "bg-blue-50 border-l-4 border-blue-500"
                        : "bg-gray-50"
                    }`}
                  >
                    <p className="text-sm">{reply.content}</p>
                    <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                      <span>
                        {reply.isAdmin ? "Admin" : selectedMessage.sender.name}
                      </span>
                      <span>
                        {new Date(reply.createdAt).toLocaleString("tr-TR")}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Reply Form */}
                <div className="space-y-3">
                  <Textarea
                    placeholder="Yanıtınızı yazın..."
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    rows={4}
                  />
                  <div className="flex justify-end">
                    <Button onClick={sendReply} disabled={!replyContent.trim()}>
                      <Send className="h-4 w-4 mr-2" />
                      Gönder
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  Görüntülemek için bir mesaj seçin
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
