import { Button } from "@/components/ui/Button";

export function CheckButton({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <Button size="lg" fullWidth className="mt-6" disabled={disabled} onClick={onClick}>
      Check
    </Button>
  );
}
