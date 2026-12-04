export type NotificationCategory = "all" | "transaction" | "security" | "bank";

export type NotificationItem = {
  id: string;
  category: Exclude<NotificationCategory, "all">;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
};

export type NotificationsResponse = {
  items: NotificationItem[];
  unreadCount: number;
};
