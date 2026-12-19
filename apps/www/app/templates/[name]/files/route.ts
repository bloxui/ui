import { getTemplates, templateFiles } from "@/lib/templates";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getTemplates().map((template) => ({ name: template.name }));
}

/** Every file of the app `blox create` would make, as { path: content }, opened in StackBlitz by the template page. */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  return Response.json(templateFiles(name));
}
