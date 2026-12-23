import { VnPayCallbackView } from "@/features/commerce/components/VnPayCallbackView";

interface VnPayCallbackPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function VnPayCallbackPage({
  searchParams,
}: VnPayCallbackPageProps) {
  // VNPay signs its parameters, so every one must reach the backend unchanged.
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const item of [value ?? []].flat()) {
      query.append(key, item);
    }
  }

  return <VnPayCallbackView queryString={query.toString()} />;
}
