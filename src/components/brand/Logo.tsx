import Link from "next/link";
import { Mascot } from "./Mascot";

export function Logo() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2" aria-label="UgaTalk home">
      <Mascot className="size-10" />
      <span className="font-display text-2xl font-extrabold tracking-tight text-forest">UgaTalk</span>
    </Link>
  );
}
