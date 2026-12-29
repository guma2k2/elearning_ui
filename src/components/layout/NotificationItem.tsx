import type { MouseEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Banknote,
  BookOpen,
  CircleHelp,
  ClipboardCheck,
  MessageSquare,
  type LucideIcon,
} from "lucide-react";
import { GuardedLink } from "@/components/layout/GuardedLink";
import { useDateFormat } from "@/hooks/useDateFormat";
import { useMarkReadMutation } from "@/hooks/useNotifications";
import { useMessages } from "@/i18n/LanguageProvider";
import type { Messages } from "@/i18n/en";
import { useIsStudent } from "@/store/authStore";
import { cn } from "@/utils/cn";
import {
  ADMIN_ROUTES,
  ROUTES,
  adminCourseEditRoute,
  adminCourseQuestionsRoute,
  courseLearningRoute,
} from "@/utils/constants";
import { formatCurrency } from "@/utils/format";
import type { Notification } from "@/utils/notificationSchema";

const ICONS: Record<Notification["type"], LucideIcon> = {
  PURCHASE_COMPLETED: BookOpen,
  NEW_QUESTION: CircleHelp,
  NEW_ANSWER: MessageSquare,
  COURSE_REVIEWED: ClipboardCheck,
  PAYMENT_ACTION_REQUIRED: Banknote,
};

interface NotificationContent {
  title: string;
  detail: string;
  href: string;
}

function getContent(
  { type, data }: Notification,
  texts: Messages["notifications"],
  isStudent: boolean
): NotificationContent {
  switch (type) {
    case "PURCHASE_COMPLETED": {
      const [first, ...others] = data.courses;
      return {
        title: texts.purchaseCompleted,
        detail:
          others.length > 0
            ? texts.andMore(first.title, others.length)
            : first.title,
        href: ROUTES.MY_LEARNING,
      };
    }
    case "NEW_QUESTION":
    case "NEW_ANSWER": {
      const name = data.actorName || texts.someone;
      const title =
        type === "NEW_QUESTION"
          ? texts.newQuestion(name)
          : isStudent
            ? texts.newAnswer(name)
            : texts.wroteAgain(name);
      return {
        title,
        detail: data.questionTitle,
        href: isStudent
          ? `${courseLearningRoute(data.courseSlug)}?question=${data.questionId}`
          : `${adminCourseQuestionsRoute(data.courseId)}&question=${data.questionId}`,
      };
    }
    case "COURSE_REVIEWED":
      return {
        title: texts.courseReviewed[data.result],
        detail: data.reason
          ? `${data.courseTitle}: ${data.reason}`
          : data.courseTitle,
        href: adminCourseEditRoute(data.courseId),
      };
    case "PAYMENT_ACTION_REQUIRED":
      return {
        title: texts.paymentAction[data.kind],
        detail: formatCurrency(data.amount),
        href: `${ADMIN_ROUTES.PAYMENTS}?kind=${data.kind}`,
      };
  }
}

export function NotificationItem({
  notification,
}: {
  notification: Notification;
}) {
  const { notifications: texts } = useMessages();
  const { formatDateTime } = useDateFormat();
  const queryClient = useQueryClient();
  const isStudent = useIsStudent();
  const markReadMutation = useMarkReadMutation();
  const { id, type, read, createdAt } = notification;
  const { title, detail, href } = getContent(notification, texts, isStudent);
  const Icon = ICONS[type];

  const markRead = () => {
    if (!read) markReadMutation.mutate(id);
  };

  const markReadInNewTab = (event: MouseEvent) => {
    const isMiddleClick = event.type === "auxclick" && event.button === 1;
    if (event.ctrlKey || event.metaKey || event.shiftKey || isMiddleClick) {
      markRead();
    }
  };

  return (
    <li>
      <GuardedLink
        href={href}
        onLeave={() => {
          // The place may be loaded already, without what the notification is about.
          void queryClient.invalidateQueries();
          markRead();
        }}
        onClick={markReadInNewTab}
        onAuxClick={markReadInNewTab}
        className="flex items-start gap-3 px-4 py-3 text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <Icon
          className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <span className="min-w-0 flex-1 space-y-0.5 break-words">
          <span className={cn("line-clamp-2", !read && "font-semibold")}>
            {title}
          </span>
          <span className="line-clamp-2 text-muted-foreground">{detail}</span>
          <span className="block text-xs tabular-nums text-muted-foreground">
            {formatDateTime(createdAt)}
          </span>
        </span>
        {!read && (
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary">
            <span className="sr-only">{texts.unread}</span>
          </span>
        )}
      </GuardedLink>
    </li>
  );
}
