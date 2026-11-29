import Link from "next/link";
import {
  AccentWord,
  Display,
  Eyebrow,
  FinePrint,
  Mono,
  Text,
} from "@/components/ui-kit";
import { GradientField, Scrim } from "@/components/art";

export default function Home() {
  return (
    <main className="min-h-dvh">
      <GradientField className="min-h-dvh" angle={172}>
        <Scrim from={0.2} to={0.82} />
        <div className="relative mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-between gap-12 px-6 py-14">
          <Eyebrow tone="accent">League Dogy</Eyebrow>

          <div className="flex flex-col gap-5">
            <Display size="lg">
              Draft smarter, build smarter, stay in the{" "}
              <AccentWord>game</AccentWord>.
            </Display>
            <Text size="md" className="max-w-[46ch] text-paper/80">
              A pocket-sized co-pilot that drafts with you, sets up your build before
              the game loads, and keeps your item path honest as the match changes.
            </Text>
            <div>
              <Link
                href="/ui-kit"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-paper px-4 text-md font-semibold text-ink-950 transition-colors duration-150 hover:bg-paper-bright"
              >
                Open the UI kit
                <span aria-hidden className="opacity-60">
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Mono tone="muted" className="text-2xs">
              next 16 · react 19 · tailwind 4
            </Mono>
            <FinePrint className="max-w-[70ch] text-paper/50">
              League Dogy isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the
              views or opinions of Riot Games or anyone officially involved in producing
              or managing Riot Games properties. Riot Games and all associated properties
              are trademarks or registered trademarks of Riot Games, Inc.
            </FinePrint>
          </div>
        </div>
      </GradientField>
    </main>
  );
}
