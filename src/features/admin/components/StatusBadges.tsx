import { Badge } from "@/components/ui/Badge";

export function AccountBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "success" : "secondary"}>
      {active ? "Active" : "Disabled"}
    </Badge>
  );
}
