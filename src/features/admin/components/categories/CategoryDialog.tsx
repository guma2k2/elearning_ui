import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  FormCheckbox,
  FormInput,
  FormSelect,
  FormTextarea,
} from "@/components/Form";
import { SubmitButton } from "@/components/SubmitButton";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { FieldGroup } from "@/components/ui/Field";
import { useSaveCategoryMutation } from "@/features/admin/api/categoriesApi";
import type { CategoryBranch } from "@/features/admin/categoryTree";
import {
  createCategorySchema,
  type CategoryFormValues,
} from "@/features/admin/schemas/categorySchema";
import { useSubmitOnce } from "@/hooks/useSubmitOnce";
import { useMessages } from "@/i18n/LanguageProvider";
import {
  API_ERROR_CODES,
  getApiErrorCode,
  getApiErrorMessage,
} from "@/types/api";
import type { Category } from "@/types/category";

interface CategoryDialogProps {
  /** Without one, the dialog creates a new category. */
  category?: Category;
  /** Of a new category. Without one, it is at the top level. */
  parentId?: number;
  tree: readonly CategoryBranch[];
  onClose: () => void;
}

export function CategoryDialog({
  category,
  parentId = category?.parentId,
  tree,
  onClose,
}: CategoryDialogProps) {
  const messages = useMessages();
  const { admin, apiErrors, common, editor, settings } = messages;
  const texts = admin.categories;
  const { mutate, error, isPending } = useSaveCategoryMutation(category?.id);
  const submitOnce = useSubmitOnce(isPending);

  const { control, handleSubmit, setError, setValue } =
    useForm<CategoryFormValues>({
      resolver: zodResolver(createCategorySchema(messages)),
      defaultValues: {
        name: category?.name ?? "",
        parentId: String(parentId ?? ""),
        description: category?.description ?? "",
        isPublish: category?.isPublish ?? true,
      },
    });

  const hasChildren = tree.some(
    ({ parent, children }) => parent.id === category?.id && children.length > 0
  );
  const parentOptions = [
    { value: "", label: texts.topLevel },
    ...tree
      .filter(({ parent }) => parent.id !== category?.id)
      .map(({ parent }) => ({
        value: String(parent.id),
        label: parent.isPublish
          ? parent.name
          : editor.hiddenCategory(parent.name),
      })),
  ];

  const isNameTaken = (reason: unknown) =>
    getApiErrorCode(reason) === API_ERROR_CODES.CATEGORY_NAME_DUPLICATED;
  const isParentGone = (reason: unknown) => {
    const code = getApiErrorCode(reason);
    return (
      code === API_ERROR_CODES.PARENT_CATEGORY_NOT_FOUND ||
      // For a new category, the API means the parent.
      (code === API_ERROR_CODES.CATEGORY_NOT_FOUND && !category)
    );
  };

  const onSubmit = ({ parentId: chosenParent, ...values }: CategoryFormValues) =>
    submitOnce(() =>
      mutate(
        {
          ...values,
          parentId: chosenParent ? Number(chosenParent) : undefined,
        },
        {
          onSuccess: () => {
            toast.success(category ? texts.saved : texts.created);
            onClose();
          },
          onError: (reason) => {
            if (isNameTaken(reason)) {
              setError(
                "name",
                { message: texts.nameTaken },
                { shouldFocus: true }
              );
            }
            if (isParentGone(reason)) {
              setValue("parentId", "");
              setError(
                "parentId",
                { message: texts.parentGone },
                { shouldFocus: true }
              );
            }
          },
        }
      )
    );

  // An error after closing would go unnoticed.
  const close = () => !isPending && onClose();

  return (
    <Dialog open onOpenChange={close}>
      <DialogHeader>
        <DialogTitle>{category ? texts.edit : texts.new}</DialogTitle>
        <DialogDescription>{texts.formText}</DialogDescription>
      </DialogHeader>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 text-sm"
      >
        <FieldGroup className="gap-5">
          <FormInput
            control={control}
            name="name"
            label={texts.name}
            maxLength={40}
            autoComplete="off"
          />
          <FormSelect
            control={control}
            name="parentId"
            label={texts.inside}
            description={hasChildren && texts.staysAtTop}
            options={parentOptions}
            disabled={hasChildren}
          />
          <FormTextarea
            control={control}
            name="description"
            label={texts.descriptionOptional}
            rows={4}
            maxLength={255}
          />
          <FormCheckbox
            control={control}
            name="isPublish"
            label={texts.showOnWebsite}
            description={texts.showHint}
          />
        </FieldGroup>

        {error && !isNameTaken(error) && !isParentGone(error) && (
          <Alert
            variant="destructive"
            title={getApiErrorMessage(error, common.saveFailed, apiErrors)}
          />
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={close}
            disabled={isPending}
          >
            {common.cancel}
          </Button>
          <SubmitButton isPending={isPending}>
            {category ? settings.saveChanges : texts.create}
          </SubmitButton>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
