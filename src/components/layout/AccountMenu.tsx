"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BookOpen,
  ChevronDown,
  Eye,
  LogOut,
  ReceiptText,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/DropdownMenu";
import { useMessages } from "@/i18n/LanguageProvider";
import { authBffClient } from "@/services/axiosClient";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/types/auth";
import { ADMIN_ROUTES, ROUTES, isAdminRole } from "@/utils/constants";

interface AccountMenuProps {
  user: AuthUser;
  /** In the staff area, staff get the way back to the website instead. */
  isInStaffArea?: boolean;
}

export function AccountMenu({
  user,
  isInStaffArea = false,
}: AccountMenuProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const { header } = useMessages();
  const name = `${user.firstName} ${user.lastName}`;
  const isStaff = isAdminRole(user.role);

  const logoutMutation = useMutation({
    mutationFn: () => authBffClient.post("/logout"),
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
      toast.success(header.signedOut);
      router.push(ROUTES.LOGIN);
      router.refresh();
    },
  });

  return (
    <DropdownMenu
      label={header.account}
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="px-2"
          aria-label={header.accountOf(name)}
        >
          <User className="h-4 w-4" />
          <span className="hidden max-w-32 truncate md:inline">{name}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      }
    >
      <DropdownMenuItem asChild>
        <Link href={isStaff ? ADMIN_ROUTES.PROFILE : ROUTES.PROFILE}>
          <User className="h-4 w-4" />
          {header.profile}
        </Link>
      </DropdownMenuItem>
      {isStaff ? (
        <DropdownMenuItem asChild>
          {isInStaffArea ? (
            <Link href={ROUTES.HOME}>
              <Eye className="h-4 w-4" />
              {header.goToWebsite}
            </Link>
          ) : (
            <Link href={ROUTES.ADMIN}>
              <ShieldCheck className="h-4 w-4" />
              {header.admin}
            </Link>
          )}
        </DropdownMenuItem>
      ) : (
        <>
          <DropdownMenuItem asChild className="lg:hidden">
            <Link href={ROUTES.MY_LEARNING}>
              <BookOpen className="h-4 w-4" />
              {header.myLearning}
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={ROUTES.PURCHASE_HISTORY}>
              <ReceiptText className="h-4 w-4" />
              {header.purchaseHistory}
            </Link>
          </DropdownMenuItem>
        </>
      )}
      <DropdownMenuSeparator />
      <DropdownMenuItem
        onClick={() => logoutMutation.mutate()}
        disabled={logoutMutation.isPending}
      >
        <LogOut className="h-4 w-4" />
        {header.signOut}
      </DropdownMenuItem>
    </DropdownMenu>
  );
}
