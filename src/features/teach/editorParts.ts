export const EDITOR_PARTS = ["content", "page", "goals", "questions"] as const;

export type EditorPart = (typeof EDITOR_PARTS)[number];

const PART_PARAM = "part";

export function findEditorPart(
  searchParams: Pick<URLSearchParams, "get">
): EditorPart {
  const name = searchParams.get(PART_PARAM);
  return EDITOR_PARTS.find((part) => part === name) ?? "content";
}

export function editorPartHref(part: EditorPart): string {
  return `?${PART_PARAM}=${part}`;
}
