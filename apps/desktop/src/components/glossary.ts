import { glossaryEntry } from "@daybreakbuilder/engine";
import { useApp } from "../state/app";

/** Plain-text rules for a term ("Grappled", "Thrown (range 20/60)"), for tooltips; undefined when nothing is loaded for it. */
export function useGlossaryText(): (term: string) => string | undefined {
  const { content, character } = useApp();
  return (term) => {
    const el = content && glossaryEntry(content.registry, term.replace(/\s*\(.*$/, ""), character?.state.rules ?? "2024");
    return el ? `${el.name}: ${el.description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()}` : undefined;
  };
}
