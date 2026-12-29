"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  BookOpen,
  ChevronDown,
  LogOut,
  ReceiptText,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
} from "lucide-react";
import { FormInput } from "@/components/Form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/DropdownMenu";
import { Skeleton } from "@/components/ui/Skeleton";
import { ROUTES } from "@/utils/constants";

const searchSchema = z.object({
  keyword: z.string().trim(),
});

type SearchFormValues = z.infer<typeof searchSchema>;

export interface SiteHeaderProps {
  /** Null when nobody is signed in. */
  user: { name: string; isStaff: boolean } | null;
  /** True until it is known whether somebody is signed in. */
  isLoading: boolean;
  /** Undefined when the cart is not loaded. */
  cartCount: number | undefined;
  onSearch: (keyword: string) => void;
  onSignOut: () => void;
  isSigningOut: boolean;
}

export function SiteHeader({
  user,
  isLoading,
  cartCount,
  onSearch,
  onSignOut,
  isSigningOut,
}: SiteHeaderProps) {
  const { control, handleSubmit } = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { keyword: "" },
  });

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href={ROUTES.HOME}
          className="shrink-0 rounded-md text-lg font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          E-Learning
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
          role="search"
          onSubmit={handleSubmit((values) => onSearch(values.keyword))}
          className="hidden max-w-md flex-1 items-center gap-2 sm:flex"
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

        <nav aria-label="Account" className="ml-auto flex items-center gap-1.5">
          <Button variant="ghost" size="icon" className="sm:hidden" asChild>
            <Link href={ROUTES.COURSES_SEARCH} aria-label="Browse courses">
              <Search className="h-4 w-4" />
            </Link>
          </Button>

          {isLoading ? (
            <div className="flex items-center gap-2" aria-busy="true">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-8 w-20" />
            </div>
          ) : user ? (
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
              <Button variant="ghost" size="icon" className="relative" asChild>
                <Link
                  href={ROUTES.CART}
                  aria-label={
                    cartCount
                      ? `Shopping cart, courses: ${cartCount}`
                      : "Shopping cart"
                  }
                >
                  <ShoppingCart className="h-4 w-4" />
                  {Boolean(cartCount) && (
                    <Badge className="absolute right-0 top-0 h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
                      {cartCount}
                    </Badge>
                  )}
                </Link>
              </Button>
              <DropdownMenu
                label="Account"
                trigger={
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Account of ${user.name}`}
                  >
                    <User className="h-4 w-4" />
                    <span className="hidden max-w-32 truncate md:inline">
                      {user.name}
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                }
              >
                <DropdownMenuItem asChild>
                  <Link href={ROUTES.PROFILE}>
                    <User className="h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="lg:hidden">
                  <Link href={ROUTES.MY_LEARNING}>
                    <BookOpen className="h-4 w-4" />
                    My learning
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={ROUTES.PURCHASE_HISTORY}>
                    <ReceiptText className="h-4 w-4" />
                    Purchase history
                  </Link>
                </DropdownMenuItem>
                {user.isStaff && (
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.ADMIN}>
                      <ShieldCheck className="h-4 w-4" />
                      Admin
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onSignOut} disabled={isSigningOut}>
                  <LogOut className="h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenu>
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
