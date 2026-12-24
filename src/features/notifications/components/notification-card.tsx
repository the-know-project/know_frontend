"use client";

import { formatTimestampToReadable } from "@/src/utils/date";
import { IconChecks, IconX } from "@tabler/icons-react";
import Image from "next/image";
import Spinner from "@/src/shared/components/spinner";
import { useNotifications } from "../hooks/use-notifications";

const NotificationCard = () => {
  const {
    notifications,
    isDeleting,
    deleteNotification,
    deleteAllNotifications,
  } = useNotifications();

  const handleDeleteSingle = async (notificationId: string) => {
    try {
      await deleteNotification(notificationId);
    } catch {
      // Avoid exposing notification request details in the browser console.
    }
  };

  const handleDeleteAll = async () => {
    try {
      await deleteAllNotifications();
    } catch {
      // Avoid exposing notification request details in the browser console.
    }
  };

  return (
    <section className="scrollbar-hide relative flex max-h-[600px] min-h-[300px] min-w-[350px] scroll-m-2 flex-col overflow-auto scroll-smooth rounded-panel border border-border-subtle bg-surface-raised/95 px-2 py-4 shadow-floating backdrop-blur-lg">
      <div className="mb-5 flex w-full flex-col items-end justify-end">
        <button
          className="group flex items-center gap-2"
          onClick={handleDeleteAll}
          disabled={isDeleting || notifications.length === 0}
        >
          <div className="font-body text-caption text-text-muted capitalize">
            <p>Mark all as read</p>
          </div>
          <IconChecks
            width={20}
            height={20}
            className="group-hover:scale-105 group-active:scale-95"
          />
        </button>
      </div>
      <div className="relative z-10 flex w-full flex-col gap-5">
        {notifications.length < 1 && (
          <h3 className="font-display self-center text-body-sm font-medium tracking-wider text-text-secondary">
            All caught up
          </h3>
        )}

        {notifications.length > 0 &&
          notifications.map((notification, index) => (
            <div className="flex w-full flex-col gap-2" key={notification.id}>
              <div
                className="motion-preset-blur-down motion-duration-700 flex items-center gap-5"
                style={{
                  animationDelay: `${index * 100}ms`,
                }}
              >
                <div className="flex w-fit items-center justify-center rounded-full bg-surface-subtle mask-auto p-2">
                  <Image
                    src={notification.image}
                    alt={`notification_image`}
                    width={30}
                    height={30}
                    className="rounded-full"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-1 capitalize">
                  <h3 className="font-body text-body-sm font-bold text-text-primary">
                    {notification.content}
                  </h3>
                  <p className="font-body text-caption text-text-muted">
                    {formatTimestampToReadable(notification.createdAt)}
                  </p>
                </div>

                {notification.secondaryImage && (
                  <Image
                    src={notification.secondaryImage}
                    alt={`notification_image`}
                    width={30}
                    height={30}
                    className="rounded-full"
                  />
                )}

                <button
                  onClick={() => handleDeleteSingle(notification.id)}
                  disabled={isDeleting}
                  className="group flex h-6 w-6 items-center justify-center rounded-full bg-surface-subtle hover:bg-status-danger/10 disabled:opacity-50"
                >
                  <IconX
                    width={12}
                    height={12}
                    className="text-text-muted group-hover:text-status-danger"
                  />
                </button>
              </div>
              <hr className="w-full border-t border-border-subtle" />
            </div>
          ))}
      </div>
    </section>
  );
};

export default NotificationCard;
