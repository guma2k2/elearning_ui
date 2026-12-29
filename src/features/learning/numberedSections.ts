import type { LearnItem, LearnSection } from "@/types/learning";

export interface NumberedLesson {
  item: LearnItem;
  /** By its place: "3.3" is the third lesson of the third section. */
  number: string;
}

export interface NumberedSection {
  id: number;
  /** With its number: "3. Working with a database". */
  title: string;
  lessons: NumberedLesson[];
}

export function getNumberedSections(
  sections: LearnSection[]
): NumberedSection[] {
  return sections.map((section, sectionIndex) => ({
    id: section.id,
    title: `${sectionIndex + 1}. ${section.title}`,
    lessons: section.curriculums.map((item, index) => ({
      item,
      number: `${sectionIndex + 1}.${index + 1}`,
    })),
  }));
}
