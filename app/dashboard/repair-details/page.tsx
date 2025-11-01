"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Printer } from 'lucide-react';

const RepairListPage = () => {
  const [repairs, setRepairs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (!token) {
        setError('กรุณาล็อกอินก่อน');
        setLoading(false);
        return;
      }

      try {
        const res = await apiClient.getRepairRequests(token);
        if (res.error) {
          setError(res.error);
          setRepairs([]);
        } else {
          setRepairs(res.data || []);
        }
      } catch (err) {
        setError('เกิดข้อผิดพลาดขณะดึงรายการ');
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="bg-red-50 border-red-200">
          <CardContent className="py-4 text-center text-red-700">{error}</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-lg">
          <Printer className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold">รายการงานซ่อม</h1>
      </div>

      {repairs.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-center">ไม่มีรายการงานซ่อม</CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {repairs.map((r) => (
            <Link key={r.id} href={`/dashboard/repair-details/${r.id}`} className="block">
              <Card>
                <CardHeader>
                  <CardTitle>{r.printerModel || 'No model'}</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-between items-center">
                  <div>
                    <div className="text-sm text-muted-foreground">Serial: {r.serialNumber || '-'}</div>
                    <div className="text-sm text-muted-foreground">Status: {r.status}</div>
                  </div>
                  <div className="text-sm text-muted-foreground">#{r.id}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default RepairListPage;
