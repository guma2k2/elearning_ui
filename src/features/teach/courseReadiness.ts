import type { EditorPart } from "@/features/teach/editorParts";
import type { AdminCourse } from "@/types/course";

export type ReadinessItem = "cover" | "description" | "price" | "video";

interface Readiness {
  item: ReadinessItem;
  isReady: boolean;
  /** Where the item is added. */
  part: EditorPart;
}

/** What the API asks for before it accepts a submission. */
export function getReadiness(course: AdminCourse): Readiness[] {
  const hasVideo = course.sections.some(({ curriculums }) =>
    curriculums.some((item) => item.type === "lecture" && item.videoId)
  );
  return [
    { item: "cover", isReady: Boolean(course.image), part: "page" },
    { item: "description", isReady: Boolean(course.description), part: "page" },
    { item: "price", isReady: course.free || course.price > 0, part: "page" },
    { item: "video", isReady: hasVideo, part: "content" },
  ];
}
