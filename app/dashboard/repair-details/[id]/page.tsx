// app/dashboard/repair-details/[id]/page.tsx
"use client";

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Printer, Package, Cog, Calendar } from 'lucide-react';

const RepairDetailsPage = () => {
  const params = useParams();
  const { id } = params; // repair request ID
  const [repairDetail, setRepairDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      if (!id) {
        setError('ไม่พบ ID ของงานซ่อม');
        setLoading(false);
        return;
      }

      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      if (!token) {
        setError('กรุณาล็อกอินก่อน');
        setLoading(false);
        return;
      }

      try {
        const res = await apiClient.getRepairDetail(token, Number(id));
        if (res.error) {
          setError(res.error);
          return;
        }
        setRepairDetail(res.data);
      } catch (err) {
        console.error('Fetch error:', err);
        setError('เกิดข้อผิดพลาดขณะดึงข้อมูล');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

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

  if (!repairDetail || !repairDetail.repairRequest) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="py-4 text-center text-muted-foreground">ไม่พบข้อมูลคำขอซ่อม</CardContent>
        </Card>
      </div>
    );
  }

  const { repairRequest, parts = [], technician } = repairDetail;
  const totalCost = parts.reduce((sum: number, p: any) => sum + p.price * p.quantity, 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-lg">
          <Printer className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold">Repair Details #{repairRequest.id}</h1>
        <Badge variant="secondary">{repairRequest.status}</Badge>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Printer Model</p>
            <p className="font-medium">{repairRequest.printerModel}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Serial Number</p>
            <p className="font-medium">{repairRequest.serialNumber}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Technician</p>
            <p className="font-medium">{technician?.name || 'ยังไม่ได้กำหนด'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <p className="text-sm text-muted-foreground">Total Cost</p>
            <p className="font-medium">฿{totalCost.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Parts Table */}
      <Card>
        <CardHeader>
          <CardTitle>อะไหล่ที่ใช้</CardTitle>
        </CardHeader>
        <CardContent>
          {parts.length === 0 ? (
            <p className="text-muted-foreground">ยังไม่มีอะไหล่</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ชื่ออะไหล่</TableHead>
                  <TableHead className="text-center">จำนวน</TableHead>
                  <TableHead className="text-right">ราคา/ชิ้น</TableHead>
                  <TableHead className="text-right">รวม</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parts.map((part: any, i: number) => (
                  <TableRow key={i}>
                    <TableCell>{part.partName}</TableCell>
                    <TableCell className="text-center">{part.quantity}</TableCell>
                    <TableCell className="text-right">฿{part.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right">฿{(part.price * part.quantity).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-bold">
                  <TableCell colSpan={3}>รวมทั้งหมด</TableCell>
                  <TableCell className="text-right">฿{totalCost.toFixed(2)}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Customer Info */}
      <Card>
        <CardHeader>
          <CardTitle>ข้อมูลลูกค้า</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p><strong>ชื่อ:</strong> {repairRequest.customer.name}</p>
          <p><strong>โทรศัพท์:</strong> {repairRequest.customer.phone || 'ไม่ระบุ'}</p>
          <p><strong>อีเมล:</strong> {repairRequest.customer.email || 'ไม่ระบุ'}</p>
          <p><strong>ที่อยู่:</strong> {repairRequest.customer.address || 'ไม่ระบุ'}</p>
        </CardContent>
      </Card>

      {/* Images */}
      {repairRequest.images && repairRequest.images.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>รูปภาพที่แนบมา</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {repairRequest.images.map((img: any, i: number) => (
                <img
                  key={i}
                  src={img.url}
                  alt={`Repair image ${i + 1}`}
                  className="rounded border object-cover w-full h-32"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RepairDetailsPage;