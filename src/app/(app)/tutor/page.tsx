import { MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata = { title: "Tutor" };

export default function TutorPage() {
  return (
    <>
      <PageHeader title="Tutor" />
      <EmptyState icon={MessageCircle} title="Your tutor is on the way" description="This screen is built in Stage 5." />
    </>
  );
}
