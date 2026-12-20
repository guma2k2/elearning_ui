import { CourseLearningView } from "@/features/learning/components/CourseLearningView";

interface LearningPageProps {
  params: Promise<{ slug: string }>;
}

export default async function LearningPage({ params }: LearningPageProps) {
  const { slug } = await params;
  return <CourseLearningView slug={decodeURIComponent(slug)} />;
}
