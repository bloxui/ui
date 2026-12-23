"use client";

import * as React from "react";
import { blockSpec, type BlockType, type Values } from "@/lib/page-builder/blocks";
import { BLOCK_COMPONENTS, blockProps } from "@/lib/page-builder/render";

/** A section as the builder sends it: its final settings and a key that stays with it when it moves. */
export interface PreviewSection {
  key: string;
  type: BlockType;
  values: Values;
}

/** Builder → preview. */
export interface PreviewPageMessage {
  source: "blox-builder";
  type: "page";
  /** Which page of the site this is; a new one starts at the top. */
  page: string;
  sections: PreviewSection[];
  selected: string | null;
  /** Scroll the selected section into view, when it was picked outside the preview. */
  scroll: boolean;
}

/** Preview → builder. */
type PreviewEventBody = { type: "ready" } | { type: "select"; key: string } | { type: "navigate"; href: string };
export type PreviewEvent = { source: "blox-builder-preview" } & PreviewEventBody;

const send = (event: PreviewEventBody) => {
  window.parent.postMessage({ source: "blox-builder-preview", ...event }, window.location.origin);
};

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Where a section is on the page. Its wrapper has no box of its own, so this joins its children. */
function boxOf(wrapper: Element | null): Box | null {
  if (!wrapper) return null;
  const rects = [...wrapper.children].map((child) => child.getBoundingClientRect()).filter((rect) => rect.width && rect.height);
  if (rects.length === 0) return null;
  const top = Math.min(...rects.map((rect) => rect.top));
  const left = Math.min(...rects.map((rect) => rect.left));
  const bottom = Math.max(...rects.map((rect) => rect.bottom));
  const right = Math.max(...rects.map((rect) => rect.right));
  return { top: top + window.scrollY, left: left + window.scrollX, width: right - left, height: bottom - top };
}

function Outline({ box, label, selected }: { box: Box; label: string; selected: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-[60]"
      style={{ top: box.top, left: box.left, width: box.width, height: box.height }}
    >
      <div className={`absolute inset-0 ${selected ? "outline-2 -outline-offset-2 outline-brand" : "outline-2 -outline-offset-2 outline-dashed outline-brand/50"}`} />
      {selected ? (
        <span className="absolute top-2 left-2 rounded-md bg-brand px-2 py-0.5 text-xs font-medium text-brand-fg shadow-sm">{label}</span>
      ) : null}
    </div>
  );
}

/**
 * The page the builder is making, rendered with the real blocks inside the preview frame. It
 * takes the page from the builder by message, and reports which section was clicked. Links
 * stay put, so clicking around never leaves the preview; a link to a page of the site asks the
 * builder to show that page.
 */
export function PagePreview() {
  const [page, setPage] = React.useState<PreviewPageMessage | null>(null);
  const [hovered, setHovered] = React.useState<string | null>(null);
  const [boxes, setBoxes] = React.useState<Record<string, Box>>({});
  const wrappers = React.useRef(new Map<string, HTMLDivElement>());
  const pendingScroll = React.useRef<string | null>(null);
  const shownPage = React.useRef<string | null>(null);

  React.useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as PreviewPageMessage | undefined;
      if (data?.source !== "blox-builder" || data.type !== "page") return;
      if (data.scroll && data.selected) pendingScroll.current = data.selected;
      // Another page of the site opens at its top, as following a link would.
      if (shownPage.current !== null && shownPage.current !== data.page) window.scrollTo({ top: 0 });
      shownPage.current = data.page;
      setPage(data);
    };
    window.addEventListener("message", onMessage);
    send({ type: "ready" });
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Clicks pick a section. Links are followed nowhere, but buttons, tabs and forms still work.
  React.useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target) return;
      const anchor = target.closest("a[href]");
      if (anchor) {
        event.preventDefault();
        const href = anchor.getAttribute("href") ?? "";
        if (href.startsWith("/") && !href.startsWith("//")) send({ type: "navigate", href });
      }
      const key = target.closest<HTMLElement>("[data-section]")?.dataset.section;
      if (key) send({ type: "select", key });
    };
    const onOver = (event: MouseEvent) => {
      const key = (event.target as Element | null)?.closest<HTMLElement>("[data-section]")?.dataset.section ?? null;
      setHovered(key);
    };
    const onLeave = () => setHovered(null);
    document.addEventListener("click", onClick, true);
    document.addEventListener("mouseover", onOver);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  // Keep the outlines on their sections as the page lays out, scrolls and resizes.
  const measure = React.useCallback(() => {
    const next: Record<string, Box> = {};
    for (const [key, wrapper] of wrappers.current) {
      const box = boxOf(wrapper);
      if (box) next[key] = box;
    }
    setBoxes(next);
  }, []);

  React.useLayoutEffect(() => {
    measure();
    const key = pendingScroll.current;
    if (key) {
      pendingScroll.current = null;
      wrappers.current.get(key)?.firstElementChild?.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }, [page, measure]);

  React.useEffect(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  if (!page) return null;

  if (page.sections.length === 0) {
    return (
      <div className="grid min-h-dvh place-items-center bg-bg p-6 text-center">
        <div className="max-w-xs space-y-2">
          <p className="font-medium">This page is empty</p>
          <p className="text-sm text-muted">Add a section from the list to see it here.</p>
        </div>
      </div>
    );
  }

  const render = (section: PreviewSection) => {
    const Component = BLOCK_COMPONENTS[section.type];
    return (
      <div
        key={section.key}
        data-section={section.key}
        className="contents"
        ref={(node) => {
          if (node) wrappers.current.set(section.key, node);
          else wrappers.current.delete(section.key);
        }}
      >
        <Component {...blockProps(section.type, section.values)} />
      </div>
    );
  };

  const role = (section: PreviewSection) => blockSpec(section.type).role;
  const header = page.sections.filter((section) => role(section) === "header");
  const middle = page.sections.filter((section) => role(section) === "section");
  const footer = page.sections.filter((section) => role(section) === "footer");
  const label = (key: string) => {
    const section = page.sections.find((item) => item.key === key);
    return section ? blockSpec(section.type).title : "";
  };

  return (
    <>
      {header.map(render)}
      <main>{middle.map(render)}</main>
      {footer.map(render)}
      {hovered && hovered !== page.selected && boxes[hovered] ? <Outline box={boxes[hovered]!} label={label(hovered)} selected={false} /> : null}
      {page.selected && boxes[page.selected] ? <Outline box={boxes[page.selected]!} label={label(page.selected)} selected /> : null}
    </>
  );
}
