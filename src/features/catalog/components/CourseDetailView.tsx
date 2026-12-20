"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  HelpCircle,
  Loader2,
  PlayCircle,
  Star,
  Tag,
  Users,
  Video,
  X,
} from "lucide-react";
import { FormInput } from "@/components/Form";
import { DetailLayoutSkeleton } from "@/components/skeletons/DetailLayoutSkeleton";
import { ListCardsSkeleton } from "@/components/skeletons/ListCardsSkeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import { StarRating } from "@/components/ui/StarRating";
import {
  useAddToCartMutation,
  useApplyCouponMutation,
  useCartItemsQuery,
  useCourseDetailQuery,
  useCourseReviewsInfiniteQuery,
  useEnrollFreeCourseMutation,
} from "@/features/catalog/api/catalogApi";
import {
  couponSchema,
  type CouponFormValues,
} from "@/features/catalog/schemas/catalogSchemas";
import { useAuthStore } from "@/store/authStore";
import { getApiErrorMessage } from "@/types/api";
import type { Coupon } from "@/types/cart";
import type { ReviewPercentages } from "@/types/review";
import {
  ROUTES,
  courseDetailRoute,
  courseLearningRoute,
  instructorProfileRoute,
} from "@/utils/constants";
import { cn } from "@/utils/cn";
import { formatCurrency, formatDate } from "@/utils/format";

interface CourseDetailViewProps {
  courseId: number;
}

const RATING_BREAKDOWN_ROWS: ReadonlyArray<{
  star: number;
  key: keyof ReviewPercentages;
}> = [
  { star: 5, key: "percentFiveStar" },
  { star: 4, key: "percentFourStar" },
  { star: 3, key: "percentThreeStar" },
  { star: 2, key: "percentTwoStar" },
  { star: 1, key: "percentOneStar" },
];

export function CourseDetailView({ courseId }: CourseDetailViewProps) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const courseQuery = useCourseDetailQuery(courseId);
  const cartQuery = useCartItemsQuery(isAuthenticated);
  const addToCartMutation = useAddToCartMutation();
  const enrollFreeMutation = useEnrollFreeCourseMutation();
  const applyCouponMutation = useApplyCouponMutation();

  const [expandedSections, setExpandedSections] = useState<Set<number>>(
    () => new Set()
  );
  const [selectedRating, setSelectedRating] = useState<number | undefined>();
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);

  const reviewsQuery = useCourseReviewsInfiniteQuery(courseId, selectedRating);

  const { control, handleSubmit, reset } = useForm<CouponFormValues>({
    resolver: zodResolver(couponSchema),
    defaultValues: { code: "" },
  });

  if (courseQuery.isLoading) {
    return <DetailLayoutSkeleton showDarkHero />;
  }

  if (courseQuery.isError || !courseQuery.data) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Course not found</h1>
        <p className="text-sm text-muted-foreground">
          {getApiErrorMessage(
            courseQuery.error,
            "Unable to load this course. Please try again later."
          )}
        </p>
        <Button asChild>
          <Link href={ROUTES.HOME}>Back to home</Link>
        </Button>
      </div>
    );
  }

  const course = courseQuery.data;
  const breadcrumbs = course.breadcrumb
    ? course.breadcrumb.split("-").map((item) => item.trim()).filter(Boolean)
    : [];
  const basePrice =
    course.discountedPrice > 0 && course.discountedPrice < course.price
      ? course.discountedPrice
      : course.price;
  const finalPrice = appliedCoupon
    ? Math.max(
        0,
        Math.round(basePrice * (1 - appliedCoupon.discountPercent / 100))
      )
    : basePrice;
  const hasBaseDiscount =
    !course.free &&
    course.discountedPrice > 0 &&
    course.discountedPrice < course.price;
  const isInCart = Boolean(
    isAuthenticated &&
      cartQuery.data?.some((item) => item.course.id === course.id)
  );
  const coverImage = course.imageURL || course.image || "/images/banner-udemy.jpg";

  const firstReviewPage = reviewsQuery.data?.pages[0];
  const allReviews =
    reviewsQuery.data?.pages.flatMap((page) => page.content) ?? [];

  const toggleSection = (sectionId: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const redirectToLogin = () => {
    router.push(
      `${ROUTES.LOGIN}?redirect=${encodeURIComponent(courseDetailRoute(course.id))}`
    );
  };

  const handleEnrollFree = () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    enrollFreeMutation.mutate(course.id, {
      onSuccess: () => {
        router.push(courseLearningRoute(course.slug));
      },
    });
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    addToCartMutation.mutate(course.id);
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }
    const baseCheckout = `${ROUTES.PAYMENT}/checkout/course/${course.id}`;
    if (appliedCoupon) {
      router.push(
        `${baseCheckout}?discountPercent=${appliedCoupon.discountPercent}&couponCode=${encodeURIComponent(appliedCoupon.code)}`
      );
      return;
    }
    router.push(baseCheckout);
  };

  const onApplyCoupon = (values: CouponFormValues) => {
    setCouponError(null);
    applyCouponMutation.mutate(values.code, {
      onSuccess: (coupon) => {
        setAppliedCoupon(coupon);
        reset({ code: "" });
      },
      onError: (error) => {
        setCouponError(getApiErrorMessage(error, "Invalid or expired coupon."));
      },
    });
  };

  return (
    <div>
      <section className="bg-slate-900 text-slate-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div className="space-y-4 lg:col-span-2">
            {breadcrumbs.length > 0 && (
              <nav className="flex flex-wrap items-center gap-1 text-xs font-medium text-indigo-300">
                {breadcrumbs.map((crumb, index) => (
                  <span key={`${crumb}-${index}`} className="inline-flex items-center gap-1">
                    {index > 0 && <ChevronRight className="h-3.5 w-3.5" />}
                    {crumb}
                  </span>
                ))}
              </nav>
            )}

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {course.title}
            </h1>

            {course.headline && (
              <p className="text-base text-slate-300">{course.headline}</p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <StarRating
                rating={course.averageRating}
                count={course.ratingCount}
                size="md"
              />
              {course.level && (
                <Badge variant="secondary" className="bg-slate-800 text-slate-100">
                  {course.level}
                </Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
              <span>
                Created by{" "}
                {course.user ? (
                  <Link
                    href={instructorProfileRoute(course.user.id)}
                    className="font-medium text-indigo-300 underline underline-offset-2 hover:text-indigo-200"
                  >
                    {course.createdBy}
                  </Link>
                ) : (
                  <span className="font-medium text-slate-100">
                    {course.createdBy}
                  </span>
                )}
              </span>
              {course.updatedAt && (
                <span>Last updated {formatDate(course.updatedAt)}</span>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-10 lg:col-span-2">
          {course.objectives && course.objectives.length > 0 && (
            <Card>
              <CardContent className="space-y-4 p-6">
                <h2 className="text-xl font-bold">What you&apos;ll learn</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {course.objectives.map((objective, index) => (
                    <li
                      key={`${objective}-${index}`}
                      className="flex items-start gap-2.5 text-sm"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{objective}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {course.sections && course.sections.length > 0 && (
            <section className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-xl font-bold">Course content</h2>
                <p className="text-sm text-muted-foreground">
                  {course.sections.length} sections &bull;{" "}
                  {course.totalLectureCourse} lectures &bull;{" "}
                  {course.totalDurationCourse} total length
                </p>
              </div>

              <div className="divide-y overflow-hidden rounded-xl border">
                {course.sections.map((section) => {
                  const isOpen = expandedSections.has(section.id);
                  return (
                    <div key={section.id} className="bg-card">
                      <button
                        type="button"
                        onClick={() => toggleSection(section.id)}
                        className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/50"
                      >
                        <div className="flex items-center gap-2 font-semibold">
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                          )}
                          <span className="text-sm sm:text-base">
                            {section.title}
                          </span>
                        </div>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {section.curriculums.length} items
                        </span>
                      </button>

                      {isOpen && (
                        <ul className="divide-y border-t bg-muted/20">
                          {section.curriculums.map((item) => (
                            <li
                              key={`${item.type}-${item.id ?? item.number}`}
                              className="flex items-center justify-between gap-4 px-6 py-2.5 text-sm"
                            >
                              <div className="flex items-center gap-2.5">
                                {item.type === "lecture" ? (
                                  <Video className="h-4 w-4 shrink-0 text-muted-foreground" />
                                ) : (
                                  <HelpCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
                                )}
                                <span>{item.title}</span>
                              </div>
                              {item.type === "lecture" &&
                                item.formattedDuration && (
                                  <span className="shrink-0 text-xs text-muted-foreground">
                                    {item.formattedDuration}
                                  </span>
                                )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {course.requirements && course.requirements.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold">Requirements</h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                {course.requirements.map((req, index) => (
                  <li key={`${req}-${index}`}>{req}</li>
                ))}
              </ul>
            </section>
          )}

          {course.description && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold">Description</h2>
              <div className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {course.description}
              </div>
            </section>
          )}

          {course.targetAudiences && course.targetAudiences.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold">Who this course is for</h2>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                {course.targetAudiences.map((audience, index) => (
                  <li key={`${audience}-${index}`}>{audience}</li>
                ))}
              </ul>
            </section>
          )}

          {course.user && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold">Instructor</h2>
              <Card>
                <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border bg-muted">
                    <Image
                      src={
                        course.user.photo ||
                        "https://img-b.udemycdn.com/user/200_H/216606612_e1ed_2.jpg"
                      }
                      alt={course.user.fullName}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="space-y-2">
                    <Link
                      href={instructorProfileRoute(course.user.id)}
                      className="text-lg font-semibold text-primary hover:underline"
                    >
                      {course.user.fullName}
                    </Link>
                    {course.user.headline && (
                      <p className="text-sm text-muted-foreground">
                        {course.user.headline}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-500" />
                        {course.user.averageRating.toFixed(1)} rating
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {course.user.numberOfStudent} students
                      </span>
                      <span>{course.user.numberOfReview} reviews</span>
                      <span>{course.user.numberOfCourse} courses</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          )}

          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold">Student reviews</h2>
              {selectedRating !== undefined && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedRating(undefined)}
                >
                  <X className="h-4 w-4" />
                  Clear {selectedRating}-star filter
                </Button>
              )}
            </div>

            {firstReviewPage && (
              <div className="grid gap-6 rounded-xl border bg-card p-5 sm:grid-cols-3">
                <div className="flex flex-col items-center justify-center gap-1 text-center">
                  <span className="text-4xl font-bold text-amber-600">
                    {course.averageRating.toFixed(1)}
                  </span>
                  <StarRating
                    rating={course.averageRating}
                    showValue={false}
                    size="md"
                  />
                  <span className="text-xs text-muted-foreground">
                    {course.ratingCount} ratings
                  </span>
                </div>

                <div className="space-y-2 sm:col-span-2">
                  {RATING_BREAKDOWN_ROWS.map(({ star, key }) => {
                    const percent = firstReviewPage[key];
                    const isActive = selectedRating === star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setSelectedRating(isActive ? undefined : star)
                        }
                        className={cn(
                          "flex w-full items-center gap-3 rounded-md px-2 py-1 text-left transition-colors hover:bg-muted",
                          isActive && "bg-accent"
                        )}
                      >
                        <span className="w-12 shrink-0 text-xs font-medium">
                          {star} star
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-amber-400"
                            style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
                          />
                        </div>
                        <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">
                          {percent}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {reviewsQuery.isLoading ? (
              <ListCardsSkeleton count={2} showRating />
            ) : allReviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No reviews yet for this filter.
              </p>
            ) : (
              <div className="space-y-4">
                {allReviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="space-y-2 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold text-sm">
                          {review.student.firstName} {review.student.lastName}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                      <StarRating
                        rating={review.ratingStar}
                        showValue={false}
                        size="sm"
                      />
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {review.content}
                      </p>
                    </CardContent>
                  </Card>
                ))}

                {reviewsQuery.hasNextPage && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => reviewsQuery.fetchNextPage()}
                    disabled={reviewsQuery.isFetchingNextPage}
                  >
                    {reviewsQuery.isFetchingNextPage && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Load more reviews
                  </Button>
                )}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-1">
          <Card className="sticky top-20 overflow-hidden shadow-md">
            <div className="relative aspect-video w-full bg-muted">
              <Image
                src={coverImage}
                alt={course.title}
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover"
                priority
              />
            </div>

            <CardContent className="space-y-5 p-6">
              <div className="flex flex-wrap items-baseline gap-2">
                {course.free ? (
                  <span className="text-2xl font-bold text-primary">Free</span>
                ) : (
                  <>
                    <span className="text-2xl font-bold">
                      {formatCurrency(finalPrice)}
                    </span>
                    {(hasBaseDiscount || appliedCoupon) && (
                      <span className="text-sm text-muted-foreground line-through">
                        {formatCurrency(course.price)}
                      </span>
                    )}
                  </>
                )}
              </div>

              <div className="space-y-2.5">
                {course.learning ? (
                  <Button className="w-full" size="lg" asChild>
                    <Link href={courseLearningRoute(course.slug)}>
                      <PlayCircle className="h-4 w-4" />
                      Go to course
                    </Link>
                  </Button>
                ) : course.free ? (
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleEnrollFree}
                    disabled={enrollFreeMutation.isPending}
                  >
                    {enrollFreeMutation.isPending && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Enroll for free
                  </Button>
                ) : (
                  <>
                    {isInCart ? (
                      <Button className="w-full" size="lg" asChild>
                        <Link href={ROUTES.CART}>Go to cart</Link>
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        size="lg"
                        onClick={handleAddToCart}
                        disabled={addToCartMutation.isPending}
                      >
                        {addToCartMutation.isPending && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        Add to cart
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      className="w-full"
                      size="lg"
                      onClick={handleBuyNow}
                    >
                      Buy now
                    </Button>
                  </>
                )}
              </div>

              <div className="space-y-2 border-t pt-4 text-xs text-muted-foreground">
                <p className="font-semibold text-foreground">
                  This course includes:
                </p>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>{course.totalDurationCourse} on-demand video</span>
                </div>
                <div className="flex items-center gap-2">
                  <Video className="h-4 w-4" />
                  <span>{course.totalLectureCourse} lectures</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  <span>Certificate of completion</span>
                </div>
              </div>

              {!course.free && !course.learning && (
                <div className="space-y-3 border-t pt-4">
                  {appliedCoupon && (
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-primary/30 bg-accent px-3 py-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Tag className="h-3.5 w-3.5 text-primary" />
                        <span>
                          <strong>{appliedCoupon.code}</strong> applied (
                          {appliedCoupon.discountPercent}% off)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAppliedCoupon(null)}
                        className="text-muted-foreground hover:text-foreground"
                        aria-label="Remove coupon"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  <form
                    onSubmit={handleSubmit(onApplyCoupon)}
                    className="flex items-start gap-2"
                    noValidate
                  >
                    <div className="flex-1">
                      <FieldGroup className="gap-0">
                        <FormInput
                          control={control}
                          name="code"
                          placeholder="Enter coupon code"
                          aria-label="Coupon code"
                          disabled={Boolean(appliedCoupon)}
                        />
                      </FieldGroup>
                    </div>
                    <Button
                      type="submit"
                      variant="secondary"
                      disabled={
                        Boolean(appliedCoupon) || applyCouponMutation.isPending
                      }
                    >
                      {applyCouponMutation.isPending && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      Apply
                    </Button>
                  </form>

                  {couponError && (
                    <p className="text-xs text-destructive">{couponError}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
