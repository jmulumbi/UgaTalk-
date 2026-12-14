import { Compass } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-screen max-w-md place-items-center px-4">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="That page doesn't exist. Head back home to keep learning."
        action={<ButtonLink href="/dashboard">Go home</ButtonLink>}
      />
    </main>
  );
}
