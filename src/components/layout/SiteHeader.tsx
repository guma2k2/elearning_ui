"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BookOpen,
  LogOut,
  ReceiptText,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { FormInput } from "@/components/Form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { authBffClient, axiosClient } from "@/services/axiosClient";
import { useAuthStore, useIsStudent } from "@/store/authStore";
import type { CartItem } from "@/types/cart";
import { CART_QUERY_KEY, ROUTES, isAdminRole } from "@/utils/constants";

const searchSchema = z.object({
  keyword: z.string(),
});

type SearchFormValues = z.infer<typeof searchSchema>;

export function SiteHeader() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isStudent = useIsStudent();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const { control, handleSubmit } = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { keyword: "" },
  });

  const { data: cartItems } = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: async () => {
      const response = await axiosClient.get<CartItem[]>("/carts");
      return response.data;
    },
    enabled: isStudent,
  });

  const logoutMutation = useMutation({
    mutationFn: () => authBffClient.post("/logout"),
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
      toast.success("Signed out");
      router.push(ROUTES.LOGIN);
      router.refresh();
    },
  });

  const onSearch = (values: SearchFormValues) => {
    const trimmed = values.keyword.trim();
    const target = trimmed
      ? `${ROUTES.COURSES_SEARCH}?keyword=${encodeURIComponent(trimmed)}`
      : ROUTES.COURSES_SEARCH;
    router.push(target);
  };

  const activeCartCount =
    cartItems?.filter((item) => !item.buyLater).length ?? 0;

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href={ROUTES.HOME} className="shrink-0">
          <Image
            src="/images/logo-udemy.svg"
            alt="E-Learning"
            width={92}
            height={34}
            priority
          />
        </Link>

        <Button
          variant="ghost"
          size="sm"
          className="hidden md:inline-flex"
          asChild
        >
          <Link href={ROUTES.COURSES_SEARCH}>Browse</Link>
        </Button>

        <form
          onSubmit={handleSubmit(onSearch)}
          className="hidden max-w-md flex-1 items-center gap-2 sm:flex"
          role="search"
        >
          <div className="flex-1">
            <FormInput
              control={control}
              name="keyword"
              type="search"
              placeholder="Search for courses..."
              aria-label="Search for courses"
            />
          </div>
          <Button
            type="submit"
            size="icon"
            variant="secondary"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </Button>
        </form>

        <nav className="ml-auto flex items-center gap-1.5">
          <Button variant="ghost" size="icon" className="sm:hidden" asChild>
            <Link href={ROUTES.COURSES_SEARCH} aria-label="Browse courses">
              <Search className="h-4 w-4" />
            </Link>
          </Button>

          {!isHydrated ? (
            <div className="flex items-center gap-2" aria-busy="true">
              <Skeleton className="h-8 w-16 rounded-md" />
              <Skeleton className="h-8 w-8 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
          ) : isAuthenticated && user ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden lg:inline-flex"
                asChild
              >
                <Link href={ROUTES.MY_LEARNING}>
                  <BookOpen className="h-4 w-4" />
                  My learning
                </Link>
              </Button>
              <Button variant="ghost" size="icon" asChild>
                <Link href={ROUTES.PURCHASE_HISTORY} aria-label="Purchase history">
                  <ReceiptText className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" className="relative" asChild>
                <Link href={ROUTES.CART} aria-label="Shopping cart">
                  <ShoppingCart className="h-4 w-4" />
                  {activeCartCount > 0 && (
                    <Badge className="absolute -right-1 -top-1 h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
                      {activeCartCount}
                    </Badge>
                  )}
                </Link>
              </Button>
              {isAdminRole(user.role) && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden md:inline-flex"
                  asChild
                >
                  <Link href={ROUTES.ADMIN}>
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </Link>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="hidden xl:inline-flex"
                asChild
              >
                <Link href={ROUTES.PROFILE}>
                  <User className="h-4 w-4" />
                  {user.firstName} {user.lastName}
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href={ROUTES.LOGIN}>Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href={ROUTES.REGISTER}>Get started</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
