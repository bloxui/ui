import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sunken p-6">
      <Empty
        title="Page not found"
        description="The page you are looking for does not exist or has moved."
        actions={
          <Button asChild>
            <Link href="/">Back to the home page</Link>
          </Button>
        }
      />
    </main>
  );
}
