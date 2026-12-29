import Link from "next/link";
import {
  Ban,
  Check,
  LockOpen,
  Pencil,
  ShieldOff,
  Trash2,
  User,
} from "lucide-react";
import { PersonAvatar } from "@/components/PersonAvatar";
import { Badge } from "@/components/ui/Badge";
import { DropdownMenuItem } from "@/components/ui/DropdownMenu";
import {
  useActivateMutation,
  useUnlockSignInMutation,
  type AccountArea,
  type Person,
} from "@/features/admin/api/peopleApi";
import { RowMenu } from "@/features/admin/components/RowMenu";
import { useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import { ADMIN_ROUTES, ROLES } from "@/utils/constants";
import { isSameUser } from "@/utils/user";

const COLUMNS: Record<AccountArea, string> = {
  students:
    "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_132px_40px] md:gap-4",
  users:
    "md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_96px_132px_40px] md:gap-4",
};

interface PeopleListProps<TPerson extends Person> {
  area: AccountArea;
  people: readonly TPerson[];
  onDeactivate: (person: TPerson) => void;
  onRemoveTwoStep: (person: TPerson) => void;
  /** Only staff can be edited and deleted. */
  onEdit?: (person: TPerson) => void;
  onDelete?: (person: TPerson) => void;
}

export function PeopleList<TPerson extends Person>({
  area,
  people,
  onDeactivate,
  onRemoveTwoStep,
  onEdit,
  onDelete,
}: PeopleListProps<TPerson>) {
  const { admin, auth, teach } = useMessages();
  const texts = admin.people;
  const currentUser = useAuthStore((state) => state.user);
  const { mutate: activate, isPending } = useActivateMutation(area);
  const { mutate: unlock, isPending: isUnlocking } =
    useUnlockSignInMutation(area);

  const renderPerson = (person: TPerson) => {
    const { id, firstName, lastName, email, active, mfaEnabled } = person;
    const name = `${firstName} ${lastName}`;
    const isMe = "role" in person && isSameUser(currentUser, person);
    return (
      <li
        key={id}
        className={`grid grid-cols-[minmax(0,1fr)_40px] items-center gap-x-3 gap-y-2 py-3.5 ${COLUMNS[area]}`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <PersonAvatar
            name={name}
            photo={"role" in person ? person.photoUrl : person.photo}
            className="h-9 w-9 bg-accent text-xs text-primary"
          />
          <div className="min-w-0">
            <h2 className="break-words text-[15px] font-semibold leading-5">
              {onEdit && !isMe ? (
                <button
                  type="button"
                  onClick={() => onEdit(person)}
                  className="max-w-full rounded-sm text-left hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {name}
                </button>
              ) : (
                name
              )}
            </h2>
            {isMe && (
              <p className="text-xs text-muted-foreground">{texts.you}</p>
            )}
          </div>
        </div>
        <div className="col-span-2 flex flex-wrap items-center gap-x-4 gap-y-1 md:contents">
          <span className="min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
            {email}
          </span>
          {"role" in person && (
            <span>
              {person.role === ROLES.ADMIN ? admin.role : teach.role}
            </span>
          )}
          <span className="flex flex-wrap gap-1">
            <Badge variant={active ? "success" : "secondary"}>
              {active ? texts.active : texts.deactivated}
            </Badge>
            {mfaEnabled && (
              <Badge variant="outline">{texts.twoStep.badge}</Badge>
            )}
          </span>
        </div>
        <RowMenu name={name}>
          {isMe ? (
            <DropdownMenuItem asChild>
              <Link href={ADMIN_ROUTES.PROFILE}>
                <User className="h-4 w-4" />
                {texts.openProfile}
              </Link>
            </DropdownMenuItem>
          ) : (
            <>
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(person)}>
                  <Pencil className="h-4 w-4" />
                  {admin.rows.edit}
                </DropdownMenuItem>
              )}
              {active && (
                <DropdownMenuItem
                  disabled={isUnlocking}
                  onClick={() => unlock(person)}
                >
                  <LockOpen className="h-4 w-4" />
                  {texts.unlock}
                </DropdownMenuItem>
              )}
              {mfaEnabled && (
                <DropdownMenuItem onClick={() => onRemoveTwoStep(person)}>
                  <ShieldOff className="h-4 w-4" />
                  {texts.twoStep.remove}
                </DropdownMenuItem>
              )}
              {active ? (
                <DropdownMenuItem
                  destructive
                  onClick={() => onDeactivate(person)}
                >
                  <Ban className="h-4 w-4" />
                  {texts.deactivate}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  disabled={isPending}
                  onClick={() => activate(person)}
                >
                  <Check className="h-4 w-4" />
                  {texts.activate}
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem destructive onClick={() => onDelete(person)}>
                  <Trash2 className="h-4 w-4" />
                  {admin.rows.delete}
                </DropdownMenuItem>
              )}
            </>
          )}
        </RowMenu>
      </li>
    );
  };

  return (
    <div>
      <div
        aria-hidden
        className={`hidden border-b pb-3 text-xs text-muted-foreground md:grid ${COLUMNS[area]}`}
      >
        <span>{texts.name}</span>
        <span>{auth.email}</span>
        {area === "users" && <span>{texts.role}</span>}
        <span>{admin.rows.status}</span>
      </div>
      <ul className="divide-y">{people.map(renderPerson)}</ul>
    </div>
  );
}
