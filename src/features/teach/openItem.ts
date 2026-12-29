import type { CurriculumItem } from "@/types/course";

/** The lesson or quiz next to the list. */
export interface OpenItem {
  /** Stays the same when a new item is stored, so its form stays too. */
  formKey: number;
  sectionId: number;
  type: CurriculumItem["type"];
  /** As it was opened or stored. Someone else can delete it meanwhile. */
  item?: CurriculumItem;
}

/** Names the form of the open item for `requestLeave`. */
export const OPEN_ITEM_ID = "open-item";
/** Names the form of a quiz question for `requestLeave`. */
export const QUESTION_FORM_ID = "question-form";
/** Names the form of a section for `requestLeave`. */
export const SECTION_FORM_ID = "section-form";

/** On phones an open item has the page for itself. */
export const HIDDEN_BY_OPEN_ITEM =
  "max-lg:group-has-[section:not([hidden])_[data-item-open]]/editor:hidden";
