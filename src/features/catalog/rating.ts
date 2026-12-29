import type { PageReviewResponse, ReviewPercentages } from "@/types/review";

export const RATING_BREAKDOWN_ROWS: ReadonlyArray<{
  star: number;
  key: keyof ReviewPercentages;
}> = [
  { star: 5, key: "percentFiveStar" },
  { star: 4, key: "percentFourStar" },
  { star: 3, key: "percentThreeStar" },
  { star: 2, key: "percentTwoStar" },
  { star: 1, key: "percentOneStar" },
];

export function getAverageRating(page: PageReviewResponse): number {
  let weighted = 0;
  let total = 0;
  for (const { star, key } of RATING_BREAKDOWN_ROWS) {
    weighted += star * page[key];
    total += page[key];
  }
  return total > 0 ? weighted / total : 0;
}
