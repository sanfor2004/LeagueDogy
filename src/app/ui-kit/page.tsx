"use client";

/**
 * The kit gallery.
 *
 * Every component in `@/components/ui-kit` appears here, in both accent
 * temperatures. This is the surface you inspect after changing anything in the
 * kit (AGENTS.md §7 step 4) — if a component is not on this page, it is not
 * finished.
 */

import { useState } from "react";
import {
  AccentWord,
  Alert,
  AskRow,
  BodyScroll,
  Button,
  ButtonRow,
  Card,
  Checkbox,
  Chip,
  ContextStrip,
  Dialog,
  Display,
  Divider,
  EmptyState,
  Eyebrow,
  FinePrint,
  FooterBar,
  Heading,
  IconButton,
  Input,
  Meter,
  Mono,
  Panel,
  PanelHeader,
  Rating,
  Row,
  RowList,
  Segmented,
  Select,
  Shell,
  Skeleton,
  Slider,
  Stat,
  StatGrid,
  StatusDot,
  Switch,
  Tabs,
  Text,
  Textarea,
  Tile,
  TileRow,
  TitleBar,
  Toast,
  Tooltip,
} from "@/components/ui-kit";
import {
  DitherField,
  GradientField,
  HalftoneField,
  Scrim,
  SlatField,
} from "@/components/art";

type Accent = "warm" | "cold";

export default function UiKitPage() {
  const [accent, setAccent] = useState<Accent>("warm");

  return (
    <main data-accent={accent} className="min-h-full bg-ink-900">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
        <Header accent={accent} onAccent={setAccent} />
        <div className="mt-10 flex flex-col gap-12">
          <ArtSection />
          <TypeSection />
          <ActionSection />
          <FormSection />
          <DataSection />
          <NavSection />
          <FeedbackSection />
          <WindowSection />
        </div>
        <Footer />
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ chrome */

function Header({
  accent,
  onAccent,
}: {
  accent: Accent;
  onAccent: (a: Accent) => void;
}) {
  return (
    <header className="flex flex-col gap-5 border-b border-ink-600 pb-8">
      <Eyebrow tone="accent">League Dogy · UI kit</Eyebrow>
      <Display size="md">
        Art is soft and textured.
        <br />
        UI is sharp, precise and <AccentWord>quiet</AccentWord>.
      </Display>
      <Text tone="muted" size="md" className="max-w-[58ch]">
        Every primitive the app is built from, in both accent temperatures. Nothing
        here hard-codes a color — switch the accent and the whole page follows.
      </Text>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Accent temperature"
          value={accent}
          onChange={onAccent}
          items={[
            { id: "warm", label: "Warm" },
            { id: "cold", label: "Cold" },
          ]}
        />
        <StatusDot state="ready" label={`data-accent="${accent}"`} />
      </div>
    </header>
  );
}

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Heading>{title}</Heading>
        <Text tone="muted" size="sm" className="max-w-[62ch]">
          {note}
        </Text>
      </div>
      {children}
    </section>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
  );
}

function Demo({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Panel>
      <PanelHeader label={label} />
      <div className="flex flex-col gap-2.5">{children}</div>
    </Panel>
  );
}

/* -------------------------------------------------------------------- art */

function ArtSection() {
  return (
    <Section
      title="Art layer"
      note="Decorative, aria-hidden and non-interactive. Soft, atmospheric and heavily textured — the counterweight to the sharp UI that sits on top of it."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ArtTile label="GradientField">
          <GradientField className="h-44" />
        </ArtTile>
        <ArtTile label="SlatField">
          <SlatField className="h-44" />
        </ArtTile>
        <ArtTile label="HalftoneField">
          <HalftoneField className="h-44" />
        </ArtTile>
        <ArtTile label="DitherField">
          <DitherField className="h-44" scale={3} />
        </ArtTile>
      </div>

      <Panel inset={false} className="overflow-hidden">
        <GradientField className="h-56" angle={165}>
          <Scrim from={0.15} to={0.75} />
          <div className="relative flex h-56 flex-col items-center justify-center gap-2 px-6 text-center">
            <Display size="sm">
              Nature doesn&apos;t guess,{" "}
              <AccentWord>Dogy</AccentWord> does not either.
            </Display>
            <FinePrint className="text-paper/70">
              A mark or a line of type never sits on bare art — always a scrim between.
            </FinePrint>
          </div>
        </GradientField>
      </Panel>
    </Section>
  );
}

function ArtTile({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="overflow-hidden rounded-lg border border-ink-600">
      {children}
      <figcaption className="border-t border-ink-600 bg-ink-850 px-2.5 py-1.5">
        <Mono tone="muted" className="text-2xs">
          {label}
        </Mono>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------- type */

function TypeSection() {
  return (
    <Section
      title="Typography"
      note="Tiny wide-tracked uppercase labels, one italic serif word per headline, and mono for anything countable."
    >
      <Grid>
        <Demo label="Display">
          <Display size="sm">
            Draft smarter, <AccentWord>build</AccentWord> smarter.
          </Display>
          <FinePrint>One serif word per headline. A second one cancels it.</FinePrint>
        </Demo>
        <Demo label="Heading & text">
          <Heading>Champion select</Heading>
          <Text>Default body copy at 13px.</Text>
          <Text tone="muted" size="sm">
            Muted secondary copy at 12px.
          </Text>
          <Text tone="faint" size="sm">
            Faint, for hints and disabled states.
          </Text>
        </Demo>
        <Demo label="Eyebrow, mono, fine print">
          <Eyebrow>Section label</Eyebrow>
          <Eyebrow tone="accent">Accent label</Eyebrow>
          <div className="flex gap-3">
            <Mono>14:32</Mono>
            <Mono tone="muted">2,450g</Mono>
            <Mono tone="accent">4.5</Mono>
          </div>
          <FinePrint>
            League Dogy isn&apos;t endorsed by Riot Games.
          </FinePrint>
        </Demo>
      </Grid>
    </Section>
  );
}

/* ---------------------------------------------------------------- actions */

function ActionSection() {
  const [busy, setBusy] = useState(false);
  return (
    <Section
      title="Actions"
      note="One accent element per view is the target. The retro bevel is a deliberate, single-use control — never a whole interface."
    >
      <Grid>
        <Demo label="Variants">
          <Button>Primary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="retro">Get Dogy</Button>
        </Demo>
        <Demo label="Sizes & states">
          <Button size="sm">Small</Button>
          <Button size="md" glyph="→">
            With glyph
          </Button>
          <Button size="lg" block>
            Block
          </Button>
          <Button disabled>Disabled</Button>
          <Button
            busy={busy}
            onClick={() => {
              setBusy(true);
              setTimeout(() => setBusy(false), 1400);
            }}
          >
            {busy ? "Applying…" : "Click to load"}
          </Button>
        </Demo>
        <Demo label="Icon buttons & rows">
          <ButtonRow align="start">
            <Tooltip label="Settings">
              <IconButton label="Settings">
                <span aria-hidden>⚙</span>
              </IconButton>
            </Tooltip>
            <IconButton label="Minimize">
              <span aria-hidden>—</span>
            </IconButton>
            <IconButton label="Close" variant="danger">
              <span aria-hidden>✕</span>
            </IconButton>
          </ButtonRow>
          <Divider label="or" />
          <ButtonRow>
            <Button variant="ghost" size="sm">
              Cancel
            </Button>
            <Button size="sm">Apply</Button>
          </ButtonRow>
        </Demo>
      </Grid>
    </Section>
  );
}

/* ------------------------------------------------------------------ forms */

function FormSection() {
  const [ask, setAsk] = useState("");
  const [auto, setAuto] = useState(true);
  const [runes, setRunes] = useState(true);
  const [top, setTop] = useState(false);
  const [interval, setIntervalValue] = useState(5);

  return (
    <Section
      title="Forms"
      note="Labels, hints and errors are wired to their control by the kit, so accessibility is the default rather than something to remember."
    >
      <Grid>
        <Demo label="Text inputs">
          <Input label="Ollama address" defaultValue="http://127.0.0.1:11434" />
          <Input
            label="Rune page name"
            placeholder="Dogy: Aatrox"
            hint="Written to the client before the game loads."
          />
          <Input label="Port" defaultValue="abc" error="Port must be a number." />
          <Textarea label="Notes" placeholder="Anything worth remembering…" rows={3} />
        </Demo>
        <Demo label="Choice">
          <Select
            label="AI model"
            options={[
              { value: "llama3.2:3b", label: "llama3.2:3b" },
              { value: "llama3.2:1b", label: "llama3.2:1b" },
              { value: "qwen2.5:3b", label: "qwen2.5:3b" },
            ]}
          />
          <Divider />
          <Switch
            checked={auto}
            onChange={setAuto}
            label="Auto-apply build"
            hint="Top bundle goes in if you don't choose."
          />
          <Switch checked={runes} onChange={setRunes} label="Apply runes" />
          <Switch checked={top} onChange={setTop} label="Always on top" />
          <Checkbox checked={runes} onChange={setRunes} label="Remember this choice" />
        </Demo>
        <Demo label="Range & ask">
          <Slider
            label="Refresh interval"
            value={interval}
            min={1}
            max={15}
            onChange={setIntervalValue}
            format={(v) => `${v} min`}
          />
          <Divider />
          <AskRow value={ask} onChange={setAsk} onSubmit={() => setAsk("")} />
          <FinePrint>
            Enter submits. The button disables itself while empty or busy.
          </FinePrint>
        </Demo>
      </Grid>
    </Section>
  );
}

/* ------------------------------------------------------------------- data */

function DataSection() {
  return (
    <Section
      title="Data display"
      note="Color is never the only channel. A rating shows its number, a status shows its label."
    >
      <Grid>
        <Demo label="Chips & status">
          <div className="flex flex-wrap gap-1.5">
            <Chip>Neutral</Chip>
            <Chip tone="accent">Best</Chip>
            <Chip tone="success">Applied</Chip>
            <Chip tone="warning">Loading</Chip>
            <Chip tone="danger">Offline</Chip>
          </div>
          <Divider />
          <StatusDot state="ready" label="ai ready · llama3.2:3b" />
          <StatusDot state="loading" label="loading model" />
          <StatusDot state="offline" label="ai napping — quick picks" />
        </Demo>

        <Demo label="Ratings & meters">
          <div className="flex flex-wrap items-center gap-1.5">
            {[0, 1.5, 2.5, 3.5, 5].map((v) => (
              <Rating key={v} value={v} />
            ))}
          </div>
          <FinePrint>The full 0–5 ramp. The number is always rendered.</FinePrint>
          <Divider />
          <Meter label="Build progress" value={62} />
          <Meter label="Confidence" value={88} tone="success" />
          <Meter label="Budget" value={24} tone="warning" />
        </Demo>

        <Demo label="Stats">
          <StatGrid cols={3}>
            <Stat label="KDA" value="7/2/11" />
            <Stat label="Gold" value="12.4k" sub="+340/min" />
            <Stat label="CS" value="184" />
          </StatGrid>
          <Divider />
          <StatGrid cols={2}>
            <Stat label="Patch" value="16.19.1" />
            <Stat label="Champions" value="171" align="right" />
          </StatGrid>
        </Demo>

        <Demo label="Rows">
          <RowList>
            <Row label="Ahri" sub="Strong vs. this comp" trailing={<Rating value={4.5} size="sm" />} selected />
            <Row label="Syndra" sub="Scales into their frontline" trailing={<Rating value={4} size="sm" />} onClick={() => {}} />
            <Row label="Orianna" sub="Safe blind pick" trailing={<Rating value={3.5} size="sm" />} onClick={() => {}} />
            <Row label="Zed" sub="Hard into two ranged" trailing={<Rating value={2} size="sm" />} onClick={() => {}} />
          </RowList>
        </Demo>

        <Demo label="Tiles">
          <Eyebrow>Item path</Eyebrow>
          <TileRow>
            <Tile state="owned">✓</Tile>
            <Tile state="owned">✓</Tile>
            <Tile state="next">●</Tile>
            <Tile state="planned" />
            <Tile state="planned" />
            <Tile state="planned" />
          </TileRow>
          <Divider />
          <TileRow>
            <Tile size={40}>40</Tile>
            <Tile size={32}>32</Tile>
            <Tile size={24}>24</Tile>
          </TileRow>
        </Demo>

        <Demo label="Cards & skeletons">
          <Card selected onClick={() => {}}>
            <Eyebrow tone="accent">★ Lane bully</Eyebrow>
            <Text size="sm" className="mt-1">
              Trade early, snowball the wave.
            </Text>
          </Card>
          <Card onClick={() => {}}>
            <Eyebrow>Scaling</Eyebrow>
            <Text size="sm" className="mt-1">
              Farm safe, win the third item.
            </Text>
          </Card>
          <Divider />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </Demo>
      </Grid>
    </Section>
  );
}

/* ------------------------------------------------------------------- nav */

function NavSection() {
  const [tab, setTab] = useState("picks");
  const [mode, setMode] = useState("rift");
  return (
    <Section
      title="Navigation"
      note="Tabs are a real tablist — arrow keys work without the caller wiring anything."
    >
      <Grid>
        <Demo label="Tabs">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { id: "picks", label: "Picks" },
              { id: "build", label: "Build", badge: <Chip tone="accent">3</Chip> },
              { id: "chat", label: "Chat" },
            ]}
          />
          <Text size="sm" tone="muted">
            Active: <Mono>{tab}</Mono>
          </Text>
        </Demo>
        <Demo label="Segmented">
          <Segmented
            label="Map"
            value={mode}
            onChange={setMode}
            items={[
              { id: "rift", label: "Rift" },
              { id: "abyss", label: "Abyss" },
            ]}
          />
          <Text size="sm" tone="muted">
            Selected: <Mono>{mode}</Mono>
          </Text>
        </Demo>
        <Demo label="Context strip">
          <div className="overflow-hidden rounded-md border border-ink-600">
            <ContextStrip left="Ranked · Mid" right="0:24" />
            <ContextStrip left="Aatrox · Lane bully" right="14:32" />
          </div>
        </Demo>
      </Grid>
    </Section>
  );
}

/* --------------------------------------------------------------- feedback */

function FeedbackSection() {
  const [open, setOpen] = useState(false);
  return (
    <Section
      title="Feedback & overlays"
      note="The dialog is a native <dialog>, so focus trapping, the top layer and Escape come from the platform."
    >
      <Grid>
        <Demo label="Alerts">
          <Alert tone="info" title="Base path shown">
            AI&apos;s napping — using the bundle&apos;s static path.
          </Alert>
          <Alert tone="success" title="Build applied." />
          <Alert tone="warning" title="Model still loading" onDismiss={() => {}}>
            First response may take a few seconds.
          </Alert>
          <Alert tone="danger" title="Couldn't write the rune page." />
        </Demo>

        <Demo label="Toasts & tooltip">
          <Toast tone="success" message="Build applied." onDismiss={() => {}} />
          <Toast
            tone="danger"
            message="Couldn't reach the client."
            action={{ label: "Retry", onClick: () => {} }}
          />
          <Divider />
          <Tooltip label="Supplementary only — the trigger keeps its own name.">
            <Button variant="outline" size="sm">
              Hover me
            </Button>
          </Tooltip>
        </Demo>

        <Demo label="Empty state & dialog">
          <EmptyState
            title="Open League and let's fetch some wins."
            body="League Dogy wakes up when you do."
            action={
              <Button size="sm" glyph="→">
                Open League
              </Button>
            }
          />
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Open dialog
          </Button>
          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            title="Overwrite rune page?"
            description="Your pages are full."
            footer={
              <>
                <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                  Keep mine
                </Button>
                <Button size="sm" onClick={() => setOpen(false)}>
                  Overwrite
                </Button>
              </>
            }
          >
            <Text size="sm" tone="muted">
              Dogy will replace the page named{" "}
              <Mono>Dogy: Aatrox</Mono> and remember this choice.
            </Text>
          </Dialog>
        </Demo>
      </Grid>
    </Section>
  );
}

/* ----------------------------------------------------------------- window */

function WindowSection() {
  return (
    <Section
      title="Window composition"
      note="The kit assembled at the real target size — 250 × 500, frameless, dark only. Both temperatures, side by side."
    >
      <div className="flex flex-wrap gap-6">
        <MiniWindow accent="warm" />
        <MiniWindow accent="cold" />
      </div>
    </Section>
  );
}

function MiniWindow({ accent }: { accent: Accent }) {
  return (
    <figure className="flex flex-col gap-2">
      <Shell
        accent={accent}
        className="h-[500px] w-[250px] rounded-[var(--radius-window)] border border-ink-600"
      >
        <TitleBar
          title="league dogy"
          mark={<span aria-hidden className="text-accent">◖</span>}
          actions={
            <>
              <IconButton label="Settings" size="sm">
                <span aria-hidden className="text-xs">⚙</span>
              </IconButton>
              <IconButton label="Minimize" size="sm">
                <span aria-hidden className="text-xs">—</span>
              </IconButton>
              <IconButton label="Close" size="sm" variant="danger">
                <span aria-hidden className="text-xs">✕</span>
              </IconButton>
            </>
          }
        />
        <ContextStrip
          left={accent === "warm" ? "Ranked · Mid" : "ARAM · Abyss"}
          right="0:24"
        />
        <BodyScroll className="flex flex-col gap-3">
          <Card selected>
            <Eyebrow tone="accent">Top pick</Eyebrow>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="text-md font-semibold text-paper">Ahri</span>
              <Rating value={4.5} />
            </div>
            <Text size="sm" tone="muted" className="mt-1">
              Safe into two melee, and her roam beats their mid.
            </Text>
          </Card>

          <div>
            <Eyebrow className="mb-1.5">Also good</Eyebrow>
            <RowList>
              <Row label="Syndra" trailing={<Rating value={4} size="sm" />} />
              <Row label="Orianna" trailing={<Rating value={3.5} size="sm" />} />
              <Row label="Viktor" trailing={<Rating value={3} size="sm" />} />
              <Row label="Zed" trailing={<Rating value={2} size="sm" />} />
            </RowList>
          </div>

          <Panel>
            <PanelHeader label="Path" />
            <TileRow>
              <Tile size={24} state="owned">✓</Tile>
              <Tile size={24} state="owned">✓</Tile>
              <Tile size={24} state="next">●</Tile>
              <Tile size={24} state="planned" />
              <Tile size={24} state="planned" />
            </TileRow>
            <Meter value={48} className="mt-2" />
          </Panel>
        </BodyScroll>
        <FooterBar>
          <StatusDot state="ready" label="ai ready" />
          <span className="flex-1" />
          <Mono tone="muted" className="text-2xs">
            16.19.1
          </Mono>
        </FooterBar>
      </Shell>
      <figcaption className="text-center">
        <Mono tone="muted" className="text-2xs">
          accent={accent}
        </Mono>
      </figcaption>
    </figure>
  );
}

/* ----------------------------------------------------------------- footer */

function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-600 pt-6">
      <FinePrint className="max-w-[70ch]">
        League Dogy isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views
        or opinions of Riot Games or anyone officially involved in producing or managing
        Riot Games properties. Riot Games and all associated properties are trademarks or
        registered trademarks of Riot Games, Inc.
      </FinePrint>
    </footer>
  );
}
