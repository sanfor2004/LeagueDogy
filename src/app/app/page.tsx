/**
 * The app — first version.
 *
 * There is no desktop shell yet, so the window is presented centred on a dark
 * page at its real target size. Champion data is read from the local knowledge
 * base here on the server and trimmed before it crosses to the browser.
 */

import { AppWindow } from "@/components/app";
import { KnowledgeBaseMissingError, loadKnowledgeBase } from "@/lib/ddragon";
import { toPickList, type PickChampion } from "@/lib/draft";

export const metadata = {
  title: "League Dogy — app",
};

// The knowledge base is read from disk, so this cannot be prerendered at build
// time and then trusted — it would pin the patch into the build output.
export const dynamic = "force-dynamic";

interface LoadResult {
  readonly champions: readonly PickChampion[];
  readonly patch: string | null;
  readonly error: string | null;
}

async function load(): Promise<LoadResult> {
  try {
    const kb = await loadKnowledgeBase();
    return { champions: toPickList(kb.champions), patch: kb.index.version, error: null };
  } catch (err) {
    // A missing knowledge base is a state the window knows how to show, not a
    // crash. Anything else is a real fault and should surface.
    if (err instanceof KnowledgeBaseMissingError) {
      return { champions: [], patch: null, error: err.message };
    }
    throw err;
  }
}

export default async function AppPage() {
  const { champions, patch, error } = await load();

  return (
    <main className="flex min-h-dvh items-center justify-center bg-ink-950 p-6">
      <AppWindow champions={champions} localPatch={patch} kbError={error} />
    </main>
  );
}
