"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  DollarSign,
  ShoppingCart,
  RefreshCw,
  Eye,
  XCircle,
  CheckCircle,
  Clock,
} from "lucide-react";

interface ErrorReport {
  id: string;
  type: "payment_failed" | "order_error" | "system_error" | "api_error";
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "investigating" | "resolved" | "closed";
  orderId?: string;
  userId?: string;
  errorData: any;
  createdAt: string;
  resolvedAt?: string;
}

export default function ErrorReportsPage() {
  const [reports, setReports] = useState<ErrorReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "open" | "critical">("all");

  useEffect(() => {
    fetchErrorReports();
  }, []);

  const fetchErrorReports = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/error-reports");
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports || []);
      }
    } catch (error) {
      console.error("Failed to fetch error reports:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateReportStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/admin/error-reports/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setReports((prev) =>
          prev.map((report) =>
            report.id === id ? { ...report, status: status as any } : report
          )
        );
      }
    } catch (error) {
      console.error("Failed to update report status:", error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-red-100 text-red-800";
      case "investigating":
        return "bg-yellow-100 text-yellow-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "payment_failed":
        return <DollarSign className="h-4 w-4" />;
      case "order_error":
        return <ShoppingCart className="h-4 w-4" />;
      case "system_error":
        return <AlertTriangle className="h-4 w-4" />;
      case "api_error":
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const filteredReports = reports.filter((report) => {
    if (filter === "open") return report.status === "open";
    if (filter === "critical") return report.severity === "critical";
    return true;
  });

  const stats = {
    total: reports.length,
    open: reports.filter((r) => r.status === "open").length,
    critical: reports.filter((r) => r.severity === "critical").length,
    resolved: reports.filter((r) => r.status === "resolved").length,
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
          <h1 className="text-3xl font-bold text-gray-900">Hata Raporları</h1>
          <p className="text-gray-600">
            Sistem hataları, ödeme sorunları ve sipariş hatalarını izleyin
          </p>
        </div>
        <Button onClick={fetchErrorReports} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Yenile
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Toplam Hata</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Açık Hatalar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.open}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Kritik Hatalar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {stats.critical}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Çözülmüş</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats.resolved}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Tabs value={filter} onValueChange={(value: any) => setFilter(value)}>
        <TabsList>
          <TabsTrigger value="all">Tümü ({stats.total})</TabsTrigger>
          <TabsTrigger value="open">Açık ({stats.open})</TabsTrigger>
          <TabsTrigger value="critical">Kritik ({stats.critical})</TabsTrigger>
        </TabsList>

        <TabsContent value={filter} className="mt-6">
          {/* Error Reports List */}
          <div className="space-y-4">
            {filteredReports.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-4" />
                  <p className="text-gray-500">Hata raporu bulunamadı</p>
                </CardContent>
              </Card>
            ) : (
              filteredReports.map((report) => (
                <Card
                  key={report.id}
                  className="transition-colors hover:shadow-md"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="mt-1">{getTypeIcon(report.type)}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {report.title}
                            </h3>
                            <Badge
                              className={getSeverityColor(report.severity)}
                            >
                              {report.severity.toUpperCase()}
                            </Badge>
                            <Badge
                              variant="secondary"
                              className={getStatusColor(report.status)}
                            >
                              {report.status.toUpperCase()}
                            </Badge>
                          </div>

                          <p className="text-sm text-gray-600 mb-3">
                            {report.description}
                          </p>

                          <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                            <div className="flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {new Date(report.createdAt).toLocaleString(
                                "tr-TR"
                              )}
                            </div>
                            {report.orderId && (
                              <span>Sipariş: #{report.orderId}</span>
                            )}
                            {report.userId && (
                              <span>Kullanıcı: {report.userId}</span>
                            )}
                          </div>

                          {/* Error Details */}
                          {report.errorData && (
                            <details className="mt-3">
                              <summary className="text-sm font-medium text-gray-700 cursor-pointer">
                                Hata Detayları
                              </summary>
                              <pre className="mt-2 p-3 bg-gray-50 rounded text-xs overflow-auto">
                                {JSON.stringify(report.errorData, null, 2)}
                              </pre>
                            </details>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        {report.status === "open" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateReportStatus(report.id, "investigating")
                            }
                          >
                            İnceleniyor
                          </Button>
                        )}
                        {report.status === "investigating" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateReportStatus(report.id, "resolved")
                            }
                          >
                            Çözüldü
                          </Button>
                        )}
                        {report.status === "resolved" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              updateReportStatus(report.id, "closed")
                            }
                          >
                            Kapat
                          </Button>
                        )}
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
