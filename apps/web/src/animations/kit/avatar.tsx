/**
 * Sports Ghuru — star-icon avatars: Choose Your Icon picker, avatar
 * reactions (Wave / Celebrate / Power Up) and the profile-visit hero.
 *
 * React + TypeScript, no external dependencies. Styling is inline plus
 * a small `sg-` keyframe sheet injected by the components that animate,
 * so the kit drops into any app without a CSS setup step. Premium 3D
 * icons only — no flat cartoons on profile surfaces.
 */

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

/* ------------------------------------------------------------------ */
/* Data model                                                          */
/* ------------------------------------------------------------------ */

export interface StarIcon {
  id: string;
  name: string;
  sport: string;
  imageUrl: string;
  jersey?: string;
  /**
   * True while the icon is built from a reference photo that still has
   * to be replaced (e.g. the Giannis entry, whose supplied photo
   * actually showed a Miami Heat player — a correct photo is still
   * needed). Provisional icons show a badge and must not be locked as
   * final benchmark assets.
   */
  provisional?: boolean;
}

/** Locked library size per sport (102 icons total). */
export const ICON_COUNTS = {
  Cricket: 29,
  Kabaddi: 12,
  Football: 16,
  Badminton: 5,
  Volleyball: 5,
  Basketball: 5,
  Tennis: 5,
  "Table Tennis": 5,
  Hockey: 5,
  Athletics: 5,
  Swimming: 5,
  Chess: 5,
  total: 102,
} as const;

export type IconSport = Exclude<keyof typeof ICON_COUNTS, "total">;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Conventional asset path for a star icon, e.g.
 * sampleIconPath("Table Tennis", "Ma Long") → "/avatars/table-tennis/ma-long.png"
 */
export function sampleIconPath(sport: string, name: string): string {
  return `/avatars/${slugify(sport)}/${slugify(name)}.png`;
}

/* ------------------------------------------------------------------ */
/* Shared styles / keyframes                                           */
/* ------------------------------------------------------------------ */

const NAVY = "#060b19";
const CYAN = "#22d3ee";
const EMERALD = "#34d399";
const GOLD = "#fbbf24";

const KEYFRAMES = `
@keyframes sg-wave {
  0% { transform: rotate(0deg) translateY(0); }
  20% { transform: rotate(-9deg) translateY(-6px); }
  40% { transform: rotate(8deg) translateY(-2px); }
  60% { transform: rotate(-7deg) translateY(-6px); }
  80% { transform: rotate(5deg) translateY(-2px); }
  100% { transform: rotate(0deg) translateY(0); }
}
@keyframes sg-celebrate {
  0% { transform: translateY(0) scale(1); }
  35% { transform: translateY(-34px) scale(1.07) rotate(-2deg); }
  55% { transform: translateY(-38px) scale(1.08) rotate(2deg); }
  75% { transform: translateY(0) scale(0.97); }
  88% { transform: translateY(-12px) scale(1.02); }
  100% { transform: translateY(0) scale(1); }
}
@keyframes sg-powerup {
  0% { transform: scale(1); filter: brightness(1); }
  40% { transform: scale(1.13); filter: brightness(1.35) saturate(1.3); }
  70% { transform: scale(1.1); filter: brightness(1.25) saturate(1.2); }
  100% { transform: scale(1); filter: brightness(1); }
}
@keyframes sg-aura {
  0% { transform: scale(0.92); opacity: 0.95; }
  100% { transform: scale(1.45); opacity: 0; }
}
@keyframes sg-confetti {
  0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
  100% { transform: translateY(190px) rotate(560deg); opacity: 0; }
}
@keyframes sg-hero-in {
  0% { opacity: 0; transform: translateY(26px) scale(0.97); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes sg-ring-pulse {
  0%, 100% { box-shadow: 0 0 0 4px rgba(34,211,238,0.55), 0 0 34px rgba(52,211,153,0.45); }
  50% { box-shadow: 0 0 0 7px rgba(251,191,36,0.55), 0 0 48px rgba(34,211,238,0.6); }
}
.sg-react-wave { animation: sg-wave 0.9s ease-in-out; transform-origin: 50% 85%; }
.sg-react-celebrate { animation: sg-celebrate 0.95s cubic-bezier(0.22, 1.4, 0.36, 1); }
.sg-react-powerup { animation: sg-powerup 1.1s ease-in-out; }
.sg-aura-ring { animation: sg-aura 1.1s ease-out forwards; }
.sg-confetti-dot { animation: sg-confetti 1.15s ease-in forwards; }
.sg-hero-in { animation: sg-hero-in 0.65s cubic-bezier(0.22, 1, 0.36, 1) both; }
.sg-avatar-ring { animation: sg-ring-pulse 2.6s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .sg-react-wave, .sg-react-celebrate, .sg-react-powerup,
  .sg-aura-ring, .sg-confetti-dot, .sg-hero-in, .sg-avatar-ring {
    animation-duration: 0.01s;
  }
}
`;

function KeyframeSheet(): ReactNode {
  return <style>{KEYFRAMES}</style>;
}

const chipBase: CSSProperties = {
  borderRadius: 999,
  border: "1px solid rgba(34,211,238,0.45)",
  background: "rgba(255,255,255,0.06)",
  color: "#e2e8f0",
  padding: "7px 14px",
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
  whiteSpace: "nowrap",
};

function formatCount(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    notation: value >= 10000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

/* ------------------------------------------------------------------ */
/* ChooseYourIcon                                                      */
/* ------------------------------------------------------------------ */

export interface ChooseYourIconProps {
  icons: StarIcon[];
  selectedId?: string;
  onSelect: (icon: StarIcon) => void;
  onUse: (icon: StarIcon) => void;
}

export function ChooseYourIcon({
  icons,
  selectedId,
  onSelect,
  onUse,
}: ChooseYourIconProps): ReactNode {
  const [query, setQuery] = useState("");
  const [sportFilter, setSportFilter] = useState<string>("All");

  // Sport chips with live counts derived from the supplied icons.
  const sportCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const icon of icons) {
      counts.set(icon.sport, (counts.get(icon.sport) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [icons]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return icons.filter((icon) => {
      if (sportFilter !== "All" && icon.sport !== sportFilter) return false;
      if (!q) return true;
      return (
        icon.name.toLowerCase().includes(q) ||
        icon.sport.toLowerCase().includes(q) ||
        (icon.jersey ?? "").toLowerCase().includes(q)
      );
    });
  }, [icons, query, sportFilter]);

  const selected =
    icons.find((icon) => icon.id === selectedId) ?? visible[0] ?? icons[0];

  return (
    <section
      className="sg-choose-icon"
      aria-label="Choose your icon"
      style={{
        background: `linear-gradient(160deg, ${NAVY} 0%, #0b1e3a 60%, #06302a 100%)`,
        color: "#f8fafc",
        borderRadius: 24,
        padding: 20,
        fontFamily:
          "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      <KeyframeSheet />
      <h2 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800 }}>
        Choose Your Icon
      </h2>
      <p style={{ margin: "0 0 16px", color: "#94a3b8", fontSize: 14 }}>
        {icons.length} premium 3D star avatars across {sportCounts.length}{" "}
        sports. Pick the one that plays like you.
      </p>

      <label
        htmlFor="sg-icon-search"
        style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}
      >
        Search icons
      </label>
      <input
        id="sg-icon-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by name, sport or jersey…"
        style={{
          width: "100%",
          boxSizing: "border-box",
          borderRadius: 14,
          border: "1px solid rgba(34,211,238,0.45)",
          background: "rgba(255,255,255,0.07)",
          color: "#f8fafc",
          padding: "12px 14px",
          fontSize: 16,
          marginBottom: 14,
        }}
      />

      <div
        role="group"
        aria-label="Filter by sport"
        style={{
          display: "flex",
          gap: 8,
          overflowX: "auto",
          paddingBottom: 6,
          marginBottom: 16,
        }}
      >
        <button
          type="button"
          aria-pressed={sportFilter === "All"}
          onClick={() => setSportFilter("All")}
          style={{
            ...chipBase,
            ...(sportFilter === "All"
              ? { background: CYAN, color: NAVY, borderColor: CYAN }
              : null),
          }}
        >
          All ({icons.length})
        </button>
        {sportCounts.map(([sport, count]) => (
          <button
            key={sport}
            type="button"
            aria-pressed={sportFilter === sport}
            onClick={() => setSportFilter(sport)}
            style={{
              ...chipBase,
              ...(sportFilter === sport
                ? { background: CYAN, color: NAVY, borderColor: CYAN }
                : null),
            }}
          >
            {sport} ({count})
          </button>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: 18,
        }}
      >
        {/* Preview panel */}
        {selected ? (
          <div
            className="sg-icon-preview"
            aria-live="polite"
            style={{
              display: "flex",
              gap: 18,
              alignItems: "center",
              flexWrap: "wrap",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(52,211,153,0.4)",
              borderRadius: 20,
              padding: 16,
            }}
          >
            <img
              key={selected.id}
              className="sg-hero-in"
              src={selected.imageUrl}
              alt={`${selected.name}, ${selected.sport} star icon`}
              width={132}
              height={132}
              style={{
                width: 132,
                height: 132,
                borderRadius: "50%",
                objectFit: "cover",
                border: `3px solid ${GOLD}`,
                background: "#0b1e3a",
              }}
            />
            <div style={{ flex: "1 1 200px", minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <span style={{ fontSize: 24, fontWeight: 800 }}>
                  {selected.name}
                </span>
                {selected.provisional ? (
                  <span
                    title="Reference photo still to be replaced — not final"
                    style={{
                      background: "rgba(251,191,36,0.18)",
                      border: `1px solid ${GOLD}`,
                      color: GOLD,
                      borderRadius: 999,
                      padding: "2px 10px",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    Provisional
                  </span>
                ) : null}
              </div>
              <p style={{ margin: "6px 0 14px", color: "#cbd5e1", fontSize: 15 }}>
                {selected.sport}
                {selected.jersey ? ` · ${selected.jersey}` : ""}
              </p>
              <button
                type="button"
                onClick={() => onUse(selected)}
                style={{
                  background: `linear-gradient(90deg, ${CYAN}, ${EMERALD})`,
                  color: NAVY,
                  border: "none",
                  borderRadius: 999,
                  padding: "12px 24px",
                  fontSize: 16,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Use this avatar
              </button>
            </div>
          </div>
        ) : (
          <p style={{ color: "#94a3b8" }}>No icons available yet.</p>
        )}

        {/* Icon grid */}
        {visible.length > 0 ? (
          <div
            role="listbox"
            aria-label="Star icons"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))",
              gap: 12,
            }}
          >
            {visible.map((icon) => {
              const isSelected = selected?.id === icon.id;
              return (
                <button
                  key={icon.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  aria-label={`${icon.name}, ${icon.sport}${
                    icon.provisional ? ", provisional" : ""
                  }`}
                  onClick={() => onSelect(icon)}
                  style={{
                    background: isSelected
                      ? "rgba(34,211,238,0.16)"
                      : "rgba(255,255,255,0.05)",
                    border: isSelected
                      ? `2px solid ${CYAN}`
                      : "2px solid rgba(255,255,255,0.1)",
                    borderRadius: 18,
                    padding: 10,
                    cursor: "pointer",
                    color: "#f8fafc",
                    textAlign: "center",
                    position: "relative",
                    transition: "transform 160ms ease, border-color 160ms ease",
                    transform: isSelected ? "scale(1.03)" : "scale(1)",
                  }}
                >
                  <img
                    src={icon.imageUrl}
                    alt=""
                    loading="lazy"
                    width={84}
                    height={84}
                    style={{
                      width: 84,
                      height: 84,
                      borderRadius: "50%",
                      objectFit: "cover",
                      background: "#0b1e3a",
                    }}
                  />
                  <span
                    style={{
                      display: "block",
                      marginTop: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      lineHeight: 1.25,
                    }}
                  >
                    {icon.name}
                  </span>
                  <span
                    style={{ display: "block", fontSize: 11, color: "#94a3b8" }}
                  >
                    {icon.sport}
                  </span>
                  {icon.provisional ? (
                    <span
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        background: GOLD,
                        color: NAVY,
                        borderRadius: 999,
                        padding: "1px 7px",
                        fontSize: 10,
                        fontWeight: 800,
                      }}
                    >
                      PROV
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : (
          <p style={{ color: "#94a3b8", margin: 0 }}>
            No icons match “{query}”
            {sportFilter !== "All" ? ` in ${sportFilter}` : ""}. Try another
            name or sport.
          </p>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* AvatarReactions                                                     */
/* ------------------------------------------------------------------ */

export type AvatarReaction = "wave" | "celebrate" | "powerup";

export interface AvatarReactionsProps {
  avatarUrl: string;
  name: string;
  onReact?: (reaction: AvatarReaction) => void;
}

const CONFETTI_COLOURS = [CYAN, EMERALD, GOLD, "#f472b6", "#a78bfa"];

/** Deterministic confetti field so re-renders never reshuffle dots. */
const CONFETTI_DOTS = Array.from({ length: 30 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: ((i * 13) % 30) / 100,
  size: 6 + ((i * 7) % 7),
  colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length] as string,
  round: i % 3 !== 0,
}));

export function AvatarReactions({
  avatarUrl,
  name,
  onReact,
}: AvatarReactionsProps): ReactNode {
  const [reaction, setReaction] = useState<{
    type: AvatarReaction;
    nonce: number;
  } | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const trigger = (type: AvatarReaction): void => {
    // Bumping the nonce remounts the animated wrapper (key change), so
    // the CSS animation restarts cleanly on every tap — even repeats.
    setReaction((prev) => ({ type, nonce: (prev?.nonce ?? 0) + 1 }));
    onReact?.(type);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setReaction(null), 1400);
  };

  const reactionClass =
    reaction?.type === "wave"
      ? "sg-react-wave"
      : reaction?.type === "celebrate"
        ? "sg-react-celebrate"
        : reaction?.type === "powerup"
          ? "sg-react-powerup"
          : "";

  const buttons: { type: AvatarReaction; label: string }[] = [
    { type: "wave", label: "Wave" },
    { type: "celebrate", label: "Celebrate" },
    { type: "powerup", label: "Power Up" },
  ];

  return (
    <div
      className="sg-avatar-reactions"
      style={{
        textAlign: "center",
        fontFamily:
          "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      <KeyframeSheet />
      <div
        style={{
          position: "relative",
          width: 200,
          height: 200,
          margin: "0 auto",
        }}
      >
        {reaction?.type === "powerup" ? (
          <span
            key={`aura-${reaction.nonce}`}
            className="sg-aura-ring"
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 6,
              borderRadius: "50%",
              border: `4px solid ${GOLD}`,
              boxShadow: `0 0 36px ${EMERALD}`,
              pointerEvents: "none",
            }}
          />
        ) : null}

        {reaction?.type === "celebrate" ? (
          <span
            key={`confetti-${reaction.nonce}`}
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              overflow: "visible",
              pointerEvents: "none",
            }}
          >
            {CONFETTI_DOTS.map((dot, i) => (
              <span
                key={i}
                className="sg-confetti-dot"
                style={{
                  position: "absolute",
                  top: -6,
                  left: `${dot.left}%`,
                  width: dot.size,
                  height: dot.round ? dot.size : dot.size * 0.45,
                  borderRadius: dot.round ? "50%" : 2,
                  background: dot.colour,
                  animationDelay: `${dot.delay}s`,
                }}
              />
            ))}
          </span>
        ) : null}

        <div
          key={reaction ? `${reaction.type}-${reaction.nonce}` : "idle"}
          className={reactionClass}
          style={{
            width: "100%",
            height: "100%",
            transition: "transform 200ms ease",
          }}
        >
          <img
            src={avatarUrl}
            alt={`${name}'s avatar`}
            width={200}
            height={200}
            style={{
              width: 200,
              height: 200,
              borderRadius: "50%",
              objectFit: "cover",
              border: `4px solid ${CYAN}`,
              background: "#0b1e3a",
              display: "block",
            }}
          />
        </div>
      </div>

      <p
        aria-live="polite"
        style={{ minHeight: 22, margin: "10px 0 4px", fontWeight: 700 }}
      >
        {reaction?.type === "wave"
          ? `${name} waves back!`
          : reaction?.type === "celebrate"
            ? `${name} is celebrating!`
            : reaction?.type === "powerup"
              ? `${name} powered up!`
              : name}
      </p>

      <div
        role="group"
        aria-label={`React with ${name}'s avatar`}
        style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}
      >
        {buttons.map((button) => (
          <button
            key={button.type}
            type="button"
            aria-pressed={reaction?.type === button.type}
            onClick={() => trigger(button.type)}
            style={{
              ...chipBase,
              padding: "10px 20px",
              fontSize: 15,
              fontWeight: 800,
              ...(reaction?.type === button.type
                ? {
                    background: `linear-gradient(90deg, ${CYAN}, ${EMERALD})`,
                    color: NAVY,
                    borderColor: "transparent",
                  }
                : null),
            }}
          >
            {button.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ProfileVisitHero                                                    */
/* ------------------------------------------------------------------ */

export interface ProfileVisitHeroProps {
  name: string;
  avatarUrl: string;
  verified?: boolean;
  views: number;
  followers: number;
  following?: boolean;
  onFollow?: () => void;
  /** Extra stats / actions rendered under the headline numbers. */
  children?: ReactNode;
}

/** Eased count-up from 0 to target on mount / target change. */
function useCountUp(target: number, durationMs = 1100): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number): void => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);
  return value;
}

export function ProfileVisitHero({
  name,
  avatarUrl,
  verified = false,
  views,
  followers,
  following = false,
  onFollow,
  children,
}: ProfileVisitHeroProps): ReactNode {
  // Views tick up live while the profile is being visited.
  const [liveViews, setLiveViews] = useState(views);
  useEffect(() => {
    setLiveViews(views);
  }, [views]);
  useEffect(() => {
    const id = window.setInterval(() => {
      setLiveViews((current) => current + 1 + Math.floor(Math.random() * 3));
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  const animatedFollowers = useCountUp(followers);
  const animatedViews = useCountUp(views);
  // Count-up first, then hand over to the live ticking value.
  const displayViews = Math.max(animatedViews, liveViews);

  return (
    <header
      className="sg-profile-hero sg-hero-in"
      aria-label={`${name}'s profile`}
      style={{
        background: `linear-gradient(150deg, ${NAVY} 0%, #0b1e3a 55%, #06302a 100%)`,
        color: "#f8fafc",
        borderRadius: 28,
        padding: "28px 22px",
        textAlign: "center",
        fontFamily:
          "'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <KeyframeSheet />
      {/* Diamond Spark accent bar */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background: `linear-gradient(90deg, ${CYAN}, ${EMERALD}, ${GOLD})`,
        }}
      />

      <img
        className="sg-avatar-ring"
        src={avatarUrl}
        alt={`${name}'s profile avatar`}
        width={148}
        height={148}
        style={{
          width: 148,
          height: 148,
          borderRadius: "50%",
          objectFit: "cover",
          border: `4px solid ${CYAN}`,
          background: "#0b1e3a",
        }}
      />

      <h2
        style={{
          margin: "16px 0 4px",
          fontSize: 30,
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          flexWrap: "wrap",
        }}
      >
        {name}
        {verified ? (
          <span
            role="img"
            aria-label="Verified profile"
            title="Verified profile"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 26,
              height: 26,
              borderRadius: "50%",
              background: CYAN,
              color: NAVY,
              fontSize: 16,
              fontWeight: 900,
            }}
          >
            ✓
          </span>
        ) : null}
      </h2>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 36,
          margin: "14px 0 18px",
          flexWrap: "wrap",
        }}
      >
        <div>
          <div
            aria-label={`${liveViews} profile views`}
            style={{ fontSize: 26, fontWeight: 800, color: GOLD }}
          >
            {formatCount(displayViews)}
          </div>
          <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>
            Profile views
          </div>
        </div>
        <div>
          <div
            aria-label={`${followers} followers`}
            style={{ fontSize: 26, fontWeight: 800, color: CYAN }}
          >
            {formatCount(animatedFollowers)}
          </div>
          <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>
            Followers
          </div>
        </div>
      </div>

      {onFollow ? (
        <button
          type="button"
          aria-pressed={following}
          onClick={onFollow}
          style={{
            background: following
              ? "rgba(255,255,255,0.1)"
              : `linear-gradient(90deg, ${CYAN}, ${EMERALD})`,
            color: following ? "#f8fafc" : NAVY,
            border: following ? "1px solid rgba(34,211,238,0.6)" : "none",
            borderRadius: 999,
            padding: "12px 34px",
            fontSize: 16,
            fontWeight: 800,
            cursor: "pointer",
            transition: "transform 160ms ease, background 160ms ease",
          }}
        >
          {following ? "Following" : "Follow"}
        </button>
      ) : null}

      {children ? <div style={{ marginTop: 20 }}>{children}</div> : null}
    </header>
  );
}
