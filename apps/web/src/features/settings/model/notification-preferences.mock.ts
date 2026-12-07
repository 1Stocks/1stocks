export type NotificationPreference = "priceMove" | "activity" | "productNews";

export const notificationPreferenceOrder = ["priceMove", "activity", "productNews"] as const;

export const mockNotificationPreferences: Record<NotificationPreference, boolean> = {
  priceMove: true,
  activity: true,
  productNews: false,
};
