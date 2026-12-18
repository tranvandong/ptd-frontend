import { generate } from "@ant-design/colors";

export const getContrastText = (bg: string, fallbackText: string) => {
    const color = bg.replace("#", "");

    const r = parseInt(color.substring(0, 2), 16);
    const g = parseInt(color.substring(2, 4), 16);
    const b = parseInt(color.substring(4, 6), 16);

    const yiq = (r * 299 + g * 587 + b * 114) / 1000;

    return yiq >= 128 ? "#1f1f1f" : fallbackText;
};

export const buildTagColor = (baseColor: string) => {
    const colors = generate(baseColor);

    return {
        text: colors[6],
        background: colors[0],
        border: colors[2],
    };
};