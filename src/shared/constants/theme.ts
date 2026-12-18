export const THEME_COLORS: { label: string; hex: string }[] = [
  { label: "Blue", hex: "#1677FF" },
  { label: "Purple", hex: "#722ED1" },
  { label: "Magenta", hex: "#EB2F96" },
  { label: "Red", hex: "#F5222D" },
  { label: "Orange", hex: "#FA541C" },
  { label: "Yellow", hex: "#FAAD14" },
  { label: "Green", hex: "#52C41A" },
];

export const THEME_COLOR_MAP = Object.fromEntries(
  THEME_COLORS.map(({ label, hex }) => [label, hex]),
);

export const DEFAULT_COLOR = THEME_COLORS[0].hex;
