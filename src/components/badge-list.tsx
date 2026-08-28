import { BADGES } from "@/lib/badges";

export function BadgeList({ badgeIds }: { badgeIds: string[] }) {
  if (!badgeIds.length) {
    return <p className="text-sm text-text-muted">Todavía sin logros. ¡A jugar!</p>;
  }
  return (
    <ul className="flex flex-wrap gap-2">
      {badgeIds.map((id) => {
        const badge = BADGES[id];
        if (!badge) return null;
        return (
          <li
            key={id}
            title={badge.description}
            className="flex items-center gap-1.5 rounded-full border border-border-line bg-surface px-3 py-1 text-sm"
          >
            <span aria-hidden>{badge.emoji}</span>
            <span className="font-medium">{badge.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
