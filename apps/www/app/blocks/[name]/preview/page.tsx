import { notFound } from "next/navigation";
import { blocks } from "@/lib/blocks";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(blocks).map((name) => ({ name }));
}

export default async function BlockPreviewPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const block = blocks[name];
  if (!block) notFound();
  const { Component } = block;
  return <Component />;
}
