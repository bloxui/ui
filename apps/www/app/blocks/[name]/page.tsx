import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { BlockDetail } from "@/components/block-detail";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { blocks } from "@/lib/blocks";
import { highlight } from "@/lib/highlight";

interface PageProps {
  params: Promise<{ name: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(blocks).map((name) => ({ name }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { name } = await params;
  const block = blocks[name];
  return block ? { title: `${block.title} block`, description: block.description } : {};
}

export default async function BlockPage({ params }: PageProps) {
  const { name } = await params;
  const block = blocks[name];
  if (!block) notFound();

  // Show the block's source as it lands in a project: imports point at the installed components.
  const item = JSON.parse(readFileSync(join(process.cwd(), "public", "r", `${block.registryName}.json`), "utf8"));
  const file = item.files[0] as { path: string; content: string };
  const code = file.content.replaceAll('from "~ui/', 'from "@/components/ui/').replaceAll('from "~lib/', 'from "@/lib/');
  const codeHtml = await highlight(code, "tsx");
  const codePath = `components/${file.path}`;

  return (
    <>
      <SiteHeader />
      <BlockDetail
        name={name}
        title={block.title}
        description={block.description}
        registryName={block.registryName}
        code={code}
        codeHtml={codeHtml}
        codePath={codePath}
      />
      <SiteFooter />
    </>
  );
}
