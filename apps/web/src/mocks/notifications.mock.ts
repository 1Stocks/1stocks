import type { NotificationItem, NotificationsResponse } from "@/types/notifications.types";

let mockNotificationsState: NotificationItem[] = [
  {
    id: "notif-1",
    category: "transaction",
    title: "Apple naik +0,91% hari ini",
    body: "Harga token AAPL mencapai Rp5.857.470 di pasar onchain.",
    timestamp: "27 Nov 2026, 22:23",
    read: false,
  },
  {
    id: "notif-2",
    category: "security",
    title: "Login baru terdeteksi",
    body: "Masuk dengan Google dari macOS Chrome di Jakarta.",
    timestamp: "27 Nov 2026, 18:10",
    read: false,
  },
  {
    id: "notif-3",
    category: "transaction",
    title: "Dividen Apple (reinvest) berhasil",
    body: "+0,00003 saham AAPL ditambahkan ke portofolio Anda.",
    timestamp: "21 Nov 2026, 09:15",
    read: false,
  },
  {
    id: "notif-4",
    category: "bank",
    title: "Rekening BCA terverifikasi",
    body: "Rekening BCA a.n. Rani Wijaya siap digunakan untuk withdraw.",
    timestamp: "19 Nov 2026, 14:42",
    read: true,
  },
  {
    id: "notif-5",
    category: "transaction",
    title: "Deposit Rupiah Rp5.000.000 berhasil",
    body: "Saldo Rupiah Anda telah bertambah dan siap untuk membeli saham.",
    timestamp: "18 Nov 2026, 10:05",
    read: true,
  },
];

export function getMockNotifications(): NotificationsResponse {
  return {
    items: mockNotificationsState.map((item) => ({ ...item })),
    unreadCount: mockNotificationsState.filter((item) => !item.read).length,
  };
}

export function markMockNotificationsRead(ids?: string[]): NotificationsResponse {
  if (!ids || ids.length === 0) {
    mockNotificationsState = mockNotificationsState.map((item) => ({ ...item, read: true }));
  } else {
    const idSet = new Set(ids);
    mockNotificationsState = mockNotificationsState.map((item) =>
      idSet.has(item.id) ? { ...item, read: true } : item,
    );
  }
  return getMockNotifications();
}
