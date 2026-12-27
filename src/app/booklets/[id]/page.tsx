"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { loadSavedBooklet, type SavedBookletStage } from "@/features/booklets/saved-booklets";

const stagePaths: Record<SavedBookletStage, string> = {
  project: "file",
  pmo: "review",
  assignment: "assignment",
  procurement: "procurement",
  authority: "approvals",
  returned: "file",
  approved: "tracking",
};

export default function BookletEntryPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  useEffect(() => {
    const booklet = loadSavedBooklet(params.id);
    if (!booklet) {
      router.replace("/booklets");
      return;
    }
    if (booklet.stage === "approved") {
      router.replace(`/tracking?booklet=${encodeURIComponent(booklet.id)}`);
      return;
    }
    router.replace(`/booklets/${encodeURIComponent(booklet.id)}/${stagePaths[booklet.stage]}`);
  }, [params.id, router]);

  return <main className="grid min-h-screen place-items-center bg-[#f4f5fa] p-6 text-center"><div><h1>جارٍ فتح الكراسة…</h1><p>يتم توجيهك إلى المرحلة الحالية.</p><Link className="button button-secondary" href="/booklets">العودة إلى كراساتي</Link></div></main>;
}
