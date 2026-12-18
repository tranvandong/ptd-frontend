import { Space, Avatar, Typography } from "antd";
import { IconDisplay } from "../../pages/teams/components/IconDisplay";
import { Team } from "../../pages/teams/type";
import { buildTagColor, getContrastText } from "../../helpers/color.helper";

const { Text } = Typography;

export const AvatarTeam = ({ team }: { team: Team }) => {
  const color = team.color || "#1677ff";
  const c = buildTagColor(color);
  const textColor = getContrastText(color, c.text);
  return (
    <Space size={4} align="baseline">
      <Avatar size={"small"} style={{ backgroundColor: c.background }}>
        <IconDisplay
          value={team.icon}
          style={{ fontSize: 16, color: textColor }}
        />
      </Avatar>
      <Text strong style={{ color: textColor }}>{team.name}</Text>
    </Space>
  );
};
