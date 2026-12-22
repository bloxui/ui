import { Button } from "@/components/ui/button";

export default function Page() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg p-6">
      <div className="max-w-md space-y-4 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Your app is ready</h1>
        <p className="text-muted">
          Edit <code className="rounded bg-neutral-soft px-1 py-0.5 text-sm">app/page.tsx</code> to start, add components with{" "}
          <code className="rounded bg-neutral-soft px-1 py-0.5 text-sm">npx @bloxui/cli add button</code>, or build a whole page in
          the page builder.
        </p>
        <Button asChild>
          <a href="https://bloxui-kit.vercel.app/builder">Open the page builder</a>
        </Button>
      </div>
    </main>
  );
}
