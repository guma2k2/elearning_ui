import { Badge, type BadgeProps } from "@/components/ui/Badge";
import type { PublicationStatus } from "@/types/course";

const PUBLICATION_BADGES: Record<
  PublicationStatus,
  { label: string; variant: BadgeProps["variant"] }
> = {
  PUBLISHED: { label: "Published", variant: "success" },
  UNDER_REVIEW: { label: "Under review", variant: "warning" },
  UNPUBLISHED: { label: "Unpublished", variant: "secondary" },
};

/** The status of a course or a review. */
export function PublicationBadge({ status }: { status: PublicationStatus }) {
  const { label, variant } = PUBLICATION_BADGES[status];
  return <Badge variant={variant}>{label}</Badge>;
}

export function AccountBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "success" : "secondary"}>
      {active ? "Active" : "Disabled"}
    </Badge>
  );
}
