import { notFound } from "next/navigation";
import { ChapterView } from "@/components/ChapterView";

const ids = { triangles: "7", fractions: "8", data: "5" } as const;

export default async function ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!Object.hasOwn(ids, slug)) notFound();
  const id = ids[slug as keyof typeof ids];
  return <ChapterView key={id} id={id} />;
}
