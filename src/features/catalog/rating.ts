import type { ReviewPercentages } from "@/types/review";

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
