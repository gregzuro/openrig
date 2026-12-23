import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Ban,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  CirclePlus,
  Clock,
  ClipboardCheck,
  GitBranch,
  History,
  Inbox,
  MessageSquareText,
  PackageCheck,
  RotateCcw,
  Route,
  Send,
  UserCheck,
} from "lucide-react";
import { cn } from "../../lib/utils.js";
import { parseSessionName } from "../../lib/session-name.js";
import { proofAssetUrl, type QueuePickup } from "../../hooks/useSlices.js";
import { ActorMark, ToolMark } from "../graphics/RuntimeMark.js";

export type ProjectMetaTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface ProjectToken {
  label: string;
  tone: ProjectMetaTone;
  icon?: LucideIcon;
}

const toneClass: Record<ProjectMetaTone, string> = {
  neutral: "border-outline-variant bg-surface-lowest/55 text-on-surface",
  info: "border-sky-300 bg-sky-50/75 text-sky-800",
  success: "border-emerald-300 bg-emerald-50/75 text-emerald-800",
  warning: "border-amber-300 bg-amber-50/80 text-amber-800",
  danger: "border-rose-300 bg-rose-50/80 text-rose-800",
};

export const statusDotClass: Record<ProjectMetaTone, string> = {
  neutral: "border-outline bg-surface-highest",
  info: "border-sky-400 bg-sky-200",
  success: "border-emerald-500 bg-emerald-400",
  warning: "border-amber-400 bg-amber-300",
  danger: "border-rose-400 bg-rose-300",
};

export function eventToken(kind: string): ProjectToken {
  const normalized = kind.toLowerCase();
  if (normalized.includes("mission_control.action_executed")) {
    return { label: "Human decision", tone: "success", icon: ClipboardCheck };
  }
  if (normalized.includes("closure_overdue") || normalized.includes("overdue")) {
    return { label: "Overdue", tone: "danger", icon: CircleAlert };
  }
  if (normalized.includes("approval")) {
    return { label: "Needs approval", tone: "warning", icon: ClipboardCheck };
  }
  if (normalized.includes("human-gate") || normalized.includes("human")) {
    return { label: "Human action", tone: "danger", icon: CircleAlert };
  }
  if (normalized.includes("inbox.denied")) {
    return { label: "Inbox denied", tone: "danger", icon: Ban };
  }
  if (normalized.includes("inbox.absorbed")) {
    return { label: "Inbox absorbed", tone: "success", icon: Inbox };
  }
  if (normalized.includes("shipped")) {
    return { label: "Shipped", tone: "success", icon: PackageCheck };
  }
  if (normalized.includes("transition.done") || normalized.includes("transition.complete")) {
    return { label: "Marked done", tone: "success", icon: CheckCircle2 };
  }
  if (normalized.includes("transition.in-progress") || normalized.includes("transition.claim")) {
    return { label: "In progress", tone: "info", icon: Clock };
  }
  if (normalized.includes("transition.pending")) {
    return { label: "Pending", tone: "warning", icon: Clock };
  }
  if (normalized.includes("transition")) {
    return { label: "State change", tone: "neutral", icon: History };
  }
  if (normalized.includes("ship") || normalized.includes("done") || normalized.includes("complete")) {
    return { label: "Completed", tone: "success", icon: CheckCircle2 };
  }
  if (normalized.includes("unclaim")) {
    return { label: "Released", tone: "neutral", icon: RotateCcw };
  }
  if (normalized.includes("claim")) {
    return { label: "Claimed", tone: "info", icon: UserCheck };
  }
  if (normalized.includes("handoff") || normalized.includes("handed_off") || normalized.includes("routed")) {
    return { label: "Handoff", tone: "info", icon: Send };
  }
  if (normalized.includes("created")) {
    return { label: "Created", tone: "info", icon: CirclePlus };
  }
  if (normalized.includes("queue.updated") || normalized.includes("queue.item.updated")) {
    return { label: "Queue update", tone: "neutral", icon: History };
  }
  if (normalized.includes("progress")) {
    return { label: "Progress", tone: "info", icon: History };
  }
  return { label: humanizeCodeLabel(kind), tone: "neutral", icon: MessageSquareText };
}

export function queueStateToken(state: string | undefined | null): ProjectToken {
  const normalized = state?.toLowerCase().trim() ?? "";
  if (!normalized) return { label: "Unknown state", tone: "neutral", icon: MessageSquareText };
  if (normalized.includes("closeout-pending-ratify")) {
    return { label: "Awaiting approval", tone: "warning", icon: ClipboardCheck };
  }
  if (normalized.includes("human-gate") || normalized.includes("pending-approval")) {
    return { label: "Needs human", tone: "danger", icon: CircleAlert };
  }
  if (normalized.includes("blocked") || normalized.includes("failed") || normalized.includes("error") || normalized.includes("denied")) {
    return { label: humanizeCodeLabel(state ?? ""), tone: "danger", icon: CircleAlert };
  }
  if (normalized.includes("handed-off") || normalized.includes("routed")) {
    return { label: "Routed", tone: "info", icon: Send };
  }
  if (normalized.includes("done") || normalized.includes("complete") || normalized.includes("closed") || normalized.includes("shipped")) {
    return { label: "Done", tone: "success", icon: CheckCircle2 };
  }
  if (normalized.includes("in-progress") || normalized.includes("running") || normalized.includes("claimed")) {
    return { label: "In progress", tone: "info", icon: UserCheck };
  }
  if (normalized.includes("pending") || normalized.includes("open") || normalized.includes("queued")) {
    return { label: "Pending", tone: "warning", icon: Clock };
  }
  if (normalized.includes("canceled") || normalized.includes("cancelled") || normalized.includes("stopped")) {
    return { label: humanizeCodeLabel(state ?? ""), tone: "neutral", icon: Ban };
  }
  return { label: humanizeCodeLabel(state ?? ""), tone: "neutral", icon: History };
}

export function scopeToken(scope: "workspace" | "mission" | "slice"): ProjectToken {
  if (scope === "workspace") return { label: "Workspace", tone: "neutral", icon: Route };
  if (scope === "mission") return { label: "Mission", tone: "info", icon: GitBranch };
  return { label: "Slice", tone: "success", icon: MessageSquareText };
}

export function stateTone(state: string | undefined): ProjectMetaTone {
  const normalized = state?.toLowerCase() ?? "";
  if (normalized.includes("done") || normalized.includes("complete") || normalized.includes("closed")) return "success";
  if (normalized.includes("fail") || normalized.includes("blocked") || normalized.includes("overdue")) return "danger";
  if (normalized.includes("pending") || normalized.includes("human") || normalized.includes("approval")) return "warning";
  if (normalized.includes("progress") || normalized.includes("claim")) return "info";
  return "neutral";
}

export function sliceStatusTone(state: string | undefined): ProjectMetaTone {
  const normalized = state?.toLowerCase() ?? "";
  if (normalized === "active" || normalized === "in-flight") return "info";
  if (normalized === "closed" || normalized.startsWith("closed-")) return "neutral";
  return stateTone(state);
}

export function humanizeCodeLabel(value: string): string {
  return value
    .replace(/[_./-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

export function compactSessionLabel(session: string | undefined | null): string {
  if (!session) return "unknown";
  if (session === "human@host") return "human@host";
  // OPR.0.4.6.MH1 FR-8: the shared parse contract (greedy first-@ rig —
  // no silent truncation of anything after a second "@").
  const parsed = parseSessionName(session);
  if (parsed.kind !== "canonical") return session;
  return `${parsed.member}@${parsed.rig}`;
}

export function formatFriendlyDate(value: string | undefined | null): string {
  if (!value) return "unknown";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const time = new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
  if (sameDay) return `Today ${time}`;
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday ${time}`;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function ProjectPill({
  token,
  compact = false,
  testId,
  className,
}: {
  token: ProjectToken;
  compact?: boolean;
  testId?: string;
  className?: string;
}) {
  const Icon = token.icon;
  return (
    <span
      data-testid={testId}
      className={cn(
        "inline-flex items-center gap-1 border font-mono uppercase tracking-[0.10em]",
        compact ? "px-1.5 py-0.5 text-[8px]" : "px-2 py-1 text-[9px]",
        toneClass[token.tone],
        className,
      )}
    >
      {Icon ? <Icon className={compact ? "h-2.5 w-2.5" : "h-3 w-3"} strokeWidth={1.6} /> : null}
      {token.label}
    </span>
  );
}

export function EventBadge({ kind, compact, testId }: { kind: string; compact?: boolean; testId?: string }) {
  return <ProjectPill token={eventToken(kind)} compact={compact} testId={testId} />;
}

export function QueueStateBadge({ state, compact, testId }: { state: string | undefined | null; compact?: boolean; testId?: string }) {
  return <ProjectPill token={queueStateToken(state)} compact={compact} testId={testId} />;
}

/** What holds a working reading when only a grace does (queue-pickup.ts PickupReceipt.grace). */
const PICKUP_GRACE_LABEL: Record<string, string> = {
  "background-shell": "background shell",
  "compaction-preparing": "preparing compaction",
  "restore-pending": "restore owed",
  "polling-check-in": "checks its queue",
  "answered-wait": "prompt wait not counted",
};

/** The pickup state as a pill. A working reading held only by a grace names the grace, so a seat kept working by a
 *  background shell reads differently from one with working activity. */
export function pickupToken(pickup: QueuePickup): ProjectToken {
  switch (pickup.state) {
    case "unclaimed":
      return { label: "Unclaimed", tone: "warning", icon: Clock };
    case "working": {
      const grace = pickup.grace ? PICKUP_GRACE_LABEL[pickup.grace] ?? humanizeCodeLabel(pickup.grace).toLowerCase() : null;
      return { label: grace ? `Working: ${grace}` : "Working", tone: "info", icon: UserCheck };
    }
    case "needs-input":
      return { label: "Needs input", tone: "danger", icon: CircleAlert };
    case "stalled-after-claim":
      return { label: "Stalled after claim", tone: "danger", icon: CircleAlert };
    case "parked":
      return { label: "Parked", tone: "neutral", icon: Clock };
    case "terminal":
      return { label: "Closed", tone: "neutral", icon: CheckCircle2 };
    default:
      return { label: humanizeCodeLabel(pickup.state), tone: "neutral", icon: History };
  }
}

/** The daemon's pickup reading for a queue item, the evidence behind it, and the time it was read. The daemon derives
 *  the reading when the item is read and it moves with the clock (a claim stalls, a grace runs out) with no queue
 *  event, so a shown reading always says when it is from.
 *
 *  In a list (detail off) only a reading that adds to the row's state badge shows: one with evidence or a grace, and
 *  not a closed one. The drawer (detail on) shows every reading. Renders spans only: callers put it inside a trigger
 *  button. */
export function PickupEvidence({
  pickup,
  readAt,
  detail = false,
  label = true,
  testId,
}: {
  pickup: QueuePickup | null | undefined;
  /** When this page received the item (epoch ms). */
  readAt?: number | null;
  detail?: boolean;
  /** Prefix the reading with "Pickup"; off where the caller labels the row. */
  label?: boolean;
  testId?: string;
}) {
  if (!pickup?.state) return null;
  if (!detail && (pickup.state === "terminal" || (!pickup.evidence && !pickup.grace))) return null;
  const readAtIso = readAt ? new Date(readAt).toISOString() : null;
  return (
    <span data-testid={testId} className="flex min-w-0 flex-wrap items-baseline gap-1.5 font-mono text-[10px] text-on-surface-variant">
      {label ? <span className="uppercase tracking-[0.10em]">Pickup</span> : null}
      <ProjectPill token={pickupToken(pickup)} compact testId={testId ? `${testId}-state` : undefined} />
      {pickup.evidence ? (
        <span data-testid={testId ? `${testId}-evidence` : undefined} className="min-w-0 break-words text-on-surface">
          {pickup.evidence}
        </span>
      ) : null}
      {pickup.stall ? (
        <span data-testid={testId ? `${testId}-stall` : undefined} className="min-w-0 break-words">
          Would read stalled without the input wait: {pickup.stall}
        </span>
      ) : null}
      {readAtIso ? (
        <span data-testid={testId ? `${testId}-as-of` : undefined} className="shrink-0" title={readAtIso}>
          as of {formatFriendlyDate(readAtIso)}
        </span>
      ) : null}
    </span>
  );
}

export function QueueCountIcon({
  count,
  testId,
}: {
  count: number;
  testId?: string;
}) {
  const label = `${count} qitem${count === 1 ? "" : "s"}`;
  return (
    <span
      data-testid={testId}
      title={label}
      aria-label={label}
      className="inline-flex shrink-0 items-center gap-1 border border-outline-variant bg-surface-lowest/45 px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-on-surface-variant"
    >
      <Inbox className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
      <span>{count}</span>
    </span>
  );
}

export function StatusDot({
  tone,
  label,
  testId,
}: {
  tone: ProjectMetaTone;
  label: string;
  testId?: string;
}) {
  return (
    <span
      data-testid={testId}
      data-tone={tone}
      title={label}
      aria-label={label}
      role="img"
      className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-full border", statusDotClass[tone])}
    />
  );
}

export function TagPill({ tag, compact = true }: { tag: string; compact?: boolean }) {
  const tone: ProjectMetaTone =
    /urgent|blocked|human/i.test(tag) ? "danger" :
    /proof|pass|done|ship/i.test(tag) ? "success" :
    /cycle|phase|qa|review/i.test(tag) ? "info" :
    "neutral";
  return <ProjectPill token={{ label: tag, tone }} compact={compact} />;
}

export function ActorChip({
  session,
  muted,
}: {
  session: string | undefined | null;
  muted?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-1 border px-1.5 py-0.5 font-mono text-[9px]",
        muted ? "border-outline-variant bg-surface-lowest/35 text-on-surface-variant" : "border-outline-variant bg-surface-lowest/55 text-on-surface",
      )}
    >
      <ActorMark actor={session} size="xs" decorative />
      <span className="truncate">{compactSessionLabel(session)}</span>
    </span>
  );
}

export function DateChip({ value }: { value: string | undefined | null }) {
  return (
    <time
      dateTime={value ?? undefined}
      className="inline-flex items-center gap-1 border border-outline-variant bg-surface-lowest/45 px-1.5 py-0.5 font-mono text-[9px] text-on-surface-variant"
    >
      <CalendarDays className="h-3 w-3" strokeWidth={1.5} />
      {formatFriendlyDate(value)}
    </time>
  );
}

export function FlowChips({
  source,
  destination,
  muted,
}: {
  source?: string | null;
  destination?: string | null;
  muted?: boolean;
}) {
  if (!source && !destination) return null;
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      <ActorChip session={source ?? "unknown source"} muted={muted} />
      <ArrowRight className="h-3.5 w-3.5 text-on-surface-variant" strokeWidth={1.4} />
      <ActorChip session={destination ?? "unresolved target"} muted={muted} />
    </div>
  );
}

export function ProofThumbnailGrid({
  sliceName,
  screenshots,
  onSelect,
  max = 4,
  testIdPrefix,
}: {
  sliceName: string;
  screenshots: string[];
  onSelect?: (relPath: string) => void;
  max?: number;
  testIdPrefix?: string;
}) {
  if (screenshots.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-2">
      {screenshots.slice(0, max).map((rel) => {
        const image = (
          <img
            data-testid={testIdPrefix ? `${testIdPrefix}-${rel}` : undefined}
            src={proofAssetUrl(sliceName, rel)}
            alt={rel}
            className="h-24 w-full border border-outline-variant bg-surface-low object-cover"
            loading="lazy"
          />
        );
        if (!onSelect) return <div key={rel}>{image}</div>;
        return (
          <button
            key={rel}
            type="button"
            onClick={() => onSelect(rel)}
            className="group relative block w-full text-left focus:outline-none focus:ring-2 focus:ring-on-surface/20"
          >
            {image}
            <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 border border-amber-400/45 bg-surface-lowest/80 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.10em] text-amber-950 backdrop-blur-sm">
              <ToolMark tool={rel} size="xs" decorative />
              Proof image
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function ProofPacketHeader({
  title,
  badge,
}: {
  title: string;
  badge: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.12em] text-on-surface-variant">
      <span className="truncate inline-flex items-center gap-1">
        <ToolMark tool="proof" size="xs" />
        {title}
      </span>
      <ProjectPill token={{ label: badge, tone: stateTone(badge) }} compact />
    </div>
  );
}
