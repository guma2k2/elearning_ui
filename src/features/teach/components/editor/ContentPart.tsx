import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useIsContentBusy } from "@/features/teach/api/curriculumApi";
import {
  DeleteContentDialog,
  type DeletedContent,
} from "@/features/teach/components/editor/DeleteContentDialog";
import { ItemEditor } from "@/features/teach/components/editor/ItemEditor";
import { OrderBar } from "@/features/teach/components/editor/OrderBar";
import { SectionBlock } from "@/features/teach/components/editor/SectionBlock";
import { SectionForm } from "@/features/teach/components/editor/SectionForm";
import { SectionMenu } from "@/features/teach/components/editor/SectionMenu";
import { SortableList } from "@/features/teach/components/editor/SortableList";
import { getSectionKey } from "@/features/teach/contentOrder";
import { useContentOrder } from "@/features/teach/hooks/useContentOrder";
import {
  OPEN_ITEM_ID,
  QUESTION_FORM_ID,
  SECTION_FORM_ID,
  type OpenItem,
} from "@/features/teach/openItem";
import { useUnsavedChanges } from "@/hooks/useUnsavedChanges";
import { useMessages } from "@/i18n/LanguageProvider";
import { useUnsavedStore } from "@/store/unsavedStore";
import type { AdminCourse } from "@/types/course";
import { cn } from "@/utils/cn";
import { getItemKey } from "@/utils/itemKey";

const OPEN_ITEM_FORMS = [OPEN_ITEM_ID, QUESTION_FORM_ID];

interface ContentPartProps {
  course: AdminCourse;
  isLocked: boolean;
}

export function ContentPart({ course, isLocked }: ContentPartProps) {
  const { editor } = useMessages();
  const requestLeave = useUnsavedStore((state) => state.requestLeave);
  const isBusy = useIsContentBusy(course.id);
  const { sections, order, isNewOrder, ...ordering } = useContentOrder(
    course.sections
  );
  useUnsavedChanges(isNewOrder ? editor.newOrder : null);

  const [openItem, setOpenItem] = useState<OpenItem | null>(null);
  const [nextFormKey, setNextFormKey] = useState(0);
  const [closedIds, setClosedIds] = useState<number[]>([]);
  const [editedSection, setEditedSection] = useState<number | "new" | null>(
    null
  );
  const [deleted, setDeleted] = useState<DeletedContent | null>(null);

  const canEdit = !isLocked;

  const open = (next: Omit<OpenItem, "formKey">) =>
    requestLeave(() => {
      setOpenItem({ ...next, formKey: nextFormKey });
      setNextFormKey(nextFormKey + 1);
    }, OPEN_ITEM_FORMS);

  const closeItem = () =>
    requestLeave(() => {
      setOpenItem(null);
      // On phones the list is only back after the next frame.
      const row = openItem?.item && getItemKey(openItem.item);
      if (row) {
        requestAnimationFrame(() => document.getElementById(row)?.focus());
      }
    }, OPEN_ITEM_FORMS);

  const editSection = (section: number | "new") =>
    requestLeave(() => setEditedSection(section), [SECTION_FORM_ID]);

  const toggle = (id: number) =>
    setClosedIds(
      closedIds.includes(id)
        ? closedIds.filter((closedId) => closedId !== id)
        : [...closedIds, id]
    );

  const isOpenItem = ({ type, id }: DeletedContent) =>
    openItem?.item?.id === id && openItem.type === type;

  return (
    <div className="-mx-4 -mt-6 sm:-mx-6 lg:-mx-8 lg:-mb-16 lg:grid lg:grid-cols-[336px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)]">
      <div className={cn("lg:border-r", openItem && "max-lg:hidden")}>
        <fieldset
          disabled={isBusy}
          className="min-w-0 pb-8 lg:sticky lg:top-16 lg:max-h-[calc(100vh-4rem)] lg:overflow-y-auto lg:[scrollbar-width:thin]"
        >
          <p className="sr-only" role="status">
            {ordering.movedPlace && editor.movedTo(ordering.movedPlace)}
          </p>
          {isNewOrder && (
            <OrderBar
              courseId={course.id}
              order={order}
              isLocked={isLocked}
              onDone={ordering.clearOrder}
            />
          )}
          <SortableList
            keys={order.map(({ key }) => key)}
            onReorder={ordering.move}
            disabled={!canEdit || isBusy}
          >
            <div>
              {sections.map((section, index) => (
                <SectionBlock
                  key={section.id}
                  section={section}
                  place={index + 1}
                  openItem={openItem}
                  canEdit={canEdit}
                  isBusy={isBusy}
                  isExpanded={!closedIds.includes(section.id)}
                  form={
                    canEdit && editedSection === section.id ? (
                      <SectionForm
                        courseId={course.id}
                        section={section}
                        onClose={() => setEditedSection(null)}
                      />
                    ) : null
                  }
                  menu={
                    <SectionMenu
                      place={index + 1}
                      isLast={index === sections.length - 1}
                      hasContent={
                        section.curriculums.length > 0 ||
                        openItem?.sectionId === section.id
                      }
                      onEdit={() => editSection(section.id)}
                      onMove={(by) =>
                        ordering.move(getSectionKey(section.id), by)
                      }
                      onDelete={() =>
                        setDeleted({
                          type: "section",
                          id: section.id,
                          title: section.title,
                        })
                      }
                    />
                  }
                  onReorder={ordering.move}
                  onToggle={() => toggle(section.id)}
                  onOpenItem={(item) =>
                    open({ sectionId: section.id, type: item.type, item })
                  }
                  onAddItem={(type) => open({ sectionId: section.id, type })}
                />
              ))}
            </div>
          </SortableList>
          {canEdit &&
            (editedSection === "new" ? (
              <SectionForm
                courseId={course.id}
                onClose={() => setEditedSection(null)}
              />
            ) : (
              <div className="p-4 lg:pl-8">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => editSection("new")}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  {editor.addSection}
                </Button>
              </div>
            ))}
        </fieldset>
      </div>

      {openItem ? (
        <ItemEditor
          key={openItem.formKey}
          courseId={course.id}
          sections={sections}
          openItem={openItem}
          isLocked={isLocked}
          isBusy={isBusy}
          onMove={ordering.move}
          onCreated={(item) => setOpenItem({ ...openItem, item })}
          onDelete={setDeleted}
          onClose={closeItem}
        />
      ) : (
        <div className="space-y-1 px-4 py-16 text-center max-lg:hidden">
          <h2 className="text-lg font-semibold">{editor.chooseTitle}</h2>
          <p className="text-muted-foreground">{editor.chooseText}</p>
        </div>
      )}

      {deleted && (
        <DeleteContentDialog
          courseId={course.id}
          content={deleted}
          onDeleted={() => {
            if (isOpenItem(deleted)) setOpenItem(null);
          }}
          onClose={() => setDeleted(null)}
        />
      )}
    </div>
  );
}
