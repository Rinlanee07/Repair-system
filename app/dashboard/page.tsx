// app/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardClient from "./DashboardClient";

const DashboardPage = () => {
  const router = useRouter();
  const [statusCounts, setStatusCounts] = useState({
    PENDING: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    WAITING_PARTS: 0,
    SHIPPED: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      // ไม่มี token → ไปหน้า login
      router.push("/");
      return;
    }

    setIsAuthenticated(true);
    setLoading(false);

    // ดึงข้อมูล status counts
    const fetchStatusCounts = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/repairs`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const repairs = await res.json();
          const counts = repairs.reduce((acc: any, repair: any) => {
            acc[repair.status] = (acc[repair.status] || 0) + 1;
            return acc;
          }, {});

          setStatusCounts({
            PENDING: counts.PENDING || 0,
            IN_PROGRESS: counts.IN_PROGRESS || 0,
            COMPLETED: counts.COMPLETED || 0,
            WAITING_PARTS: counts.WAITING_PARTS || 0,
            SHIPPED: counts.SHIPPED || 0,
          });
        } else if (res.status === 401) {
          // token หมดอายุหรือไม่ valid
          localStorage.removeItem("token");
          router.push("/");
        }
      } catch (error) {
        console.error("Failed to fetch status counts:", error);
        // อาจ redirect ไป login ถ้าเกิด network error รุนแรง
      }
    };

    fetchStatusCounts();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // จะ redirect ไปแล้ว
  }

  return <DashboardClient statusCounts={statusCounts} />;
};

export default DashboardPage;