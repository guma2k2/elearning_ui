import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/utils/constants";

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
        <Link href={ROUTES.HOME} className="flex items-center gap-2">
          <Image
            src="/images/logo-udemy.svg"
            alt="E-Learning"
            width={80}
            height={30}
          />
        </Link>
        <nav className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
          <Link href={ROUTES.HOME} className="hover:text-foreground">
            Home
          </Link>
          <Link href={ROUTES.COURSES_SEARCH} className="hover:text-foreground">
            Browse Courses
          </Link>
          <Link href={ROUTES.LOGIN} className="hover:text-foreground">
            Sign in
          </Link>
          <Link href={ROUTES.REGISTER} className="hover:text-foreground">
            Sign up
          </Link>
        </nav>
      </div>
    </footer>
  );
}
