import { Tag } from "antd";
import { TagProps } from "antd/lib";
import { buildTagColor, getContrastText } from "../../../helpers/color.helper";

export const CustomTag = ({ color, children, style, ...rest }: TagProps) => {
  const c = buildTagColor(color);
  const textColor = getContrastText(color, c.text);
  return (
    <Tag
      {...rest}
      style={{
        color: textColor,
        backgroundColor: c.background,
        fontWeight: 600,
        ...style,
      }}
      bordered={false}
    >
      {children}
    </Tag>
  );
};
