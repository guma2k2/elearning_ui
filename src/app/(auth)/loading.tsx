import { FormCardSkeleton } from "@/components/skeletons/FormCardSkeleton";

export default function AuthLoading() {
  return <FormCardSkeleton fields={2} className="w-full max-w-md" />;
}
