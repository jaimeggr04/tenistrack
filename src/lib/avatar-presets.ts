// Preset avatars: a tennis-ball glyph in two of the app's own palette colors,
// rendered as inline SVG data URIs. No network request, no storage bucket —
// just a small fixed set of on-brand options for people who'd rather not
// upload a photo.
function ballAvatar(bg: string, seam: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <rect width="128" height="128" fill="${bg}" />
    <circle cx="64" cy="64" r="46" fill="none" stroke="${seam}" stroke-width="6" />
    <path d="M 25 34 Q 64 64 25 94" fill="none" stroke="${seam}" stroke-width="6" />
    <path d="M 103 34 Q 64 64 103 94" fill="none" stroke="${seam}" stroke-width="6" />
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export interface AvatarPreset {
  id: string;
  url: string;
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: "clay", url: ballAvatar("#bd5b39", "#f7f5ee") },
  { id: "court", url: ballAvatar("#1e3a3f", "#c9db4a") },
  { id: "ace", url: ballAvatar("#c9db4a", "#1e3a3f") },
  { id: "fault", url: ballAvatar("#c1425a", "#f7f5ee") },
  { id: "ink", url: ballAvatar("#14181a", "#bd5b39") },
  { id: "clay-strong", url: ballAvatar("#a44827", "#c9db4a") },
  { id: "chalk", url: ballAvatar("#f7f5ee", "#c1425a") },
  { id: "ace-strong", url: ballAvatar("#a8bb2e", "#14181a") },
];
