/**
 * The page builder on the website describes each marketing block: its settings and their
 * defaults. Rendering a block with the builder's defaults must give exactly what it renders on
 * its own, or a page made in the builder would not match the code it hands out.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BENTO_VISUALS, FEATURE_ICONS, PAGE_BLOCKS, type BlockType } from "../../../../apps/www/lib/page-builder/blocks";
import { BLOCK_COMPONENTS, blockProps } from "../../../../apps/www/lib/page-builder/render";
import * as Icons from "../lib/icons";
import { bentoVisuals } from "./bento-grid";

describe("page builder block settings", () => {
  for (const type of Object.keys(PAGE_BLOCKS) as BlockType[]) {
    it(`${type}: the builder's defaults render the block exactly as its own defaults do`, () => {
      const Component = BLOCK_COMPONENTS[type];
      const own = renderToStaticMarkup(<Component />);
      const fromBuilder = renderToStaticMarkup(<Component {...blockProps(type, PAGE_BLOCKS[type].defaults)} />);
      expect(fromBuilder).toBe(own);
    });
  }

  it("every icon and tile picture the builder offers exists", () => {
    for (const { component } of Object.values(FEATURE_ICONS)) expect(Icons).toHaveProperty(component);
    expect(Object.keys(bentoVisuals).sort()).toEqual(Object.keys(BENTO_VISUALS).sort());
  });

  it("every field has a default, so the settings panel always has a value to show", () => {
    for (const [type, spec] of Object.entries(PAGE_BLOCKS)) {
      for (const field of spec.fields) {
        const optional = ("optional" in field && field.optional) || field.key === "copyright";
        if (!optional) expect(spec.defaults, `${type}.${field.key}`).toHaveProperty(field.key);
      }
    }
  });
});
