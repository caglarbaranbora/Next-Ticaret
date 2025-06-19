"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  Search,
  MoreHorizontal,
  UserCheck,
  Shield,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
  isActive: boolean;
  emailVerified: boolean;
  lastLoginAt?: string;
  createdAt: string;
  _count: {
    orders: number;
  };
}

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { isDark } = useAdminTheme();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (res.ok) {
        fetchUsers();
      } else {
        alert("Kullanıcı durumu güncellenirken hata oluştu");
      }
    } catch (error) {
      console.error("Toggle user status error:", error);
      alert("Kullanıcı durumu güncellenirken hata oluştu");
    }
  };

  const updateUserRole = async (userId: string, role: "USER" | "ADMIN") => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role }),
      });

      if (res.ok) {
        fetchUsers();
      } else {
        alert("Kullanıcı rolü güncellenirken hata oluştu");
      }
    } catch (error) {
      console.error("Update user role error:", error);
      alert("Kullanıcı rolü güncellenirken hata oluştu");
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      (user.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
      (user.email?.toLowerCase() || "").includes(search.toLowerCase())
  );

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className={cn(
              "text-3xl font-bold",
              isDark ? "text-white" : "text-gray-900"
            )}
          >
            Kullanıcılar
          </h1>
          <p className={cn(isDark ? "text-gray-300" : "text-gray-600")}>
            Kayıtlı kullanıcıları yönetin
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card
          className={cn(
            "border bg-white",
            isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
          )}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle
              className={cn(
                "text-sm font-medium",
                isDark ? "text-white" : "text-gray-900"
              )}
            >
              Toplam Kullanıcı
            </CardTitle>
            <Users
              className={cn(
                "h-4 w-4",
                isDark ? "text-gray-400" : "text-gray-500"
              )}
            />
          </CardHeader>
          <CardContent>
            <div
              className={cn(
                "text-2xl font-bold",
                isDark ? "text-white" : "text-gray-900"
              )}
            >
              {users.length}
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            "border bg-white",
            isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
          )}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle
              className={cn(
                "text-sm font-medium",
                isDark ? "text-white" : "text-gray-900"
              )}
            >
              Aktif Kullanıcı
            </CardTitle>
            <UserCheck
              className={cn(
                "h-4 w-4",
                isDark ? "text-gray-400" : "text-gray-500"
              )}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {users.filter((u) => u.isActive).length}
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            "border bg-white",
            isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
          )}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle
              className={cn(
                "text-sm font-medium",
                isDark ? "text-white" : "text-gray-900"
              )}
            >
              Admin Kullanıcı
            </CardTitle>
            <Shield
              className={cn(
                "h-4 w-4",
                isDark ? "text-gray-400" : "text-gray-500"
              )}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {users.filter((u) => u.role === "ADMIN").length}
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            "border bg-white",
            isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
          )}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle
              className={cn(
                "text-sm font-medium",
                isDark ? "text-white" : "text-gray-900"
              )}
            >
              Doğrulanmış Email
            </CardTitle>
            <UserCheck
              className={cn(
                "h-4 w-4",
                isDark ? "text-gray-400" : "text-gray-500"
              )}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {users.filter((u) => u.emailVerified).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card
        className={cn(
          "border bg-white",
          isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn("text-lg", isDark ? "text-white" : "text-gray-900")}
          >
            Filtreler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search
                  className={cn(
                    "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2",
                    isDark ? "text-gray-400" : "text-gray-500"
                  )}
                />
                <Input
                  placeholder="Kullanıcı ara..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={cn(
                    "pl-10 focus:border-blue-500 focus:ring-blue-500",
                    isDark
                      ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      : "border-gray-200"
                  )}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card
        className={cn(
          "border bg-white",
          isDark ? "bg-gray-800 border-gray-700" : "border-gray-200"
        )}
      >
        <CardHeader>
          <CardTitle className={cn(isDark ? "text-white" : "text-gray-900")}>
            Kullanıcı Listesi
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow
                  className={cn(isDark ? "border-gray-700" : "border-gray-200")}
                >
                  <TableHead
                    className={cn(
                      "font-semibold",
                      isDark ? "text-gray-200" : "text-gray-900"
                    )}
                  >
                    Kullanıcı
                  </TableHead>
                  <TableHead
                    className={cn(
                      "font-semibold",
                      isDark ? "text-gray-200" : "text-gray-900"
                    )}
                  >
                    Email
                  </TableHead>
                  <TableHead
                    className={cn(
                      "font-semibold",
                      isDark ? "text-gray-200" : "text-gray-900"
                    )}
                  >
                    Rol
                  </TableHead>
                  <TableHead
                    className={cn(
                      "font-semibold",
                      isDark ? "text-gray-200" : "text-gray-900"
                    )}
                  >
                    Durum
                  </TableHead>
                  <TableHead
                    className={cn(
                      "font-semibold",
                      isDark ? "text-gray-200" : "text-gray-900"
                    )}
                  >
                    Sipariş
                  </TableHead>
                  <TableHead
                    className={cn(
                      "font-semibold",
                      isDark ? "text-gray-200" : "text-gray-900"
                    )}
                  >
                    Son Giriş
                  </TableHead>
                  <TableHead
                    className={cn(
                      "font-semibold",
                      isDark ? "text-gray-200" : "text-gray-900"
                    )}
                  >
                    Kayıt Tarihi
                  </TableHead>
                  <TableHead
                    className={cn(
                      "text-right font-semibold",
                      isDark ? "text-gray-200" : "text-gray-900"
                    )}
                  >
                    İşlemler
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow
                    key={user.id}
                    className={cn(
                      isDark
                        ? "border-gray-700 hover:bg-gray-700/50"
                        : "border-gray-200 hover:bg-gray-50"
                    )}
                  >
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <div
                            className={cn(
                              "font-medium",
                              isDark ? "text-white" : "text-gray-900"
                            )}
                          >
                            {user.name || "Ad yok"}
                          </div>
                          {user.emailVerified && (
                            <Badge
                              variant="secondary"
                              className="text-xs bg-green-100 text-green-800 hover:bg-green-100"
                            >
                              Doğrulanmış
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-sm",
                        isDark ? "text-gray-300" : "text-gray-700"
                      )}
                    >
                      {user.email || "Email yok"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          user.role === "ADMIN" ? "default" : "secondary"
                        }
                        className={cn(
                          "text-xs",
                          user.role === "ADMIN"
                            ? "bg-blue-100 text-blue-800 hover:bg-blue-100"
                            : "bg-gray-100 text-gray-800 hover:bg-gray-100"
                        )}
                      >
                        {user.role === "ADMIN" ? "Admin" : "Kullanıcı"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={user.isActive ? "default" : "destructive"}
                        className={cn(
                          "text-xs",
                          user.isActive
                            ? "bg-green-100 text-green-800 hover:bg-green-100"
                            : "bg-red-100 text-red-800 hover:bg-red-100"
                        )}
                      >
                        {user.isActive ? "Aktif" : "Pasif"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "text-sm font-medium",
                          isDark ? "text-gray-300" : "text-gray-700"
                        )}
                      >
                        {user._count.orders}
                      </span>
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-sm",
                        isDark ? "text-gray-400" : "text-gray-600"
                      )}
                    >
                      {user.lastLoginAt ? formatDate(user.lastLoginAt) : "Hiç"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-sm",
                        isDark ? "text-gray-400" : "text-gray-600"
                      )}
                    >
                      {formatDate(user.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            className={cn(
                              "h-8 w-8 p-0",
                              isDark
                                ? "text-gray-300 hover:bg-gray-700"
                                : "text-gray-700 hover:bg-gray-100"
                            )}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className={cn(
                            "border",
                            isDark
                              ? "bg-gray-800 border-gray-700"
                              : "bg-white border-gray-200"
                          )}
                        >
                          <DropdownMenuItem
                            onClick={() =>
                              toggleUserStatus(user.id, user.isActive)
                            }
                            className={cn(
                              "cursor-pointer",
                              isDark
                                ? "text-gray-300 hover:bg-gray-700 focus:bg-gray-700"
                                : "text-gray-700 hover:bg-gray-100 focus:bg-gray-100"
                            )}
                          >
                            {user.isActive ? "Pasif Yap" : "Aktif Yap"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              updateUserRole(
                                user.id,
                                user.role === "ADMIN" ? "USER" : "ADMIN"
                              )
                            }
                            className={cn(
                              "cursor-pointer",
                              isDark
                                ? "text-gray-300 hover:bg-gray-700 focus:bg-gray-700"
                                : "text-gray-700 hover:bg-gray-100 focus:bg-gray-100"
                            )}
                          >
                            {user.role === "ADMIN"
                              ? "Kullanıcı Yap"
                              : "Admin Yap"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
