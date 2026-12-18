import Icon from "@ant-design/icons";
import GiraffeSvg from "../../assets/svg/giraffe.svg?react";
import SquirrelSvg from "../../assets/svg/squirrel.svg?react";
import BearSvg from "../../assets/svg/bear.svg?react";
import BunnySvg from "../../assets/svg/bunny.svg?react";
import BirdSvg from "../../assets/svg/bird.svg?react";
import DolphinSvg from "../../assets/svg/dolphin.svg?react";
import AlligatorSvg from "../../assets/svg/alligator.svg?react";
import ZaloSvg from "../../assets/svg/zalo.svg?react";
import SidebarSvg from "../../assets/svg/sidebar.svg?react";

export const GiraffeIcon = () => <Icon component={GiraffeSvg} />;
export const SquirrelIcon = () => <Icon component={SquirrelSvg} />;
export const BearIcon = () => <Icon component={BearSvg} />;
export const BunnyIcon = () => <Icon component={BunnySvg} />;
export const BirdIcon = () => <Icon component={BirdSvg} />;
export const DolphinIcon = () => <Icon component={DolphinSvg} />;
export const AlligatorIcon = () => <Icon component={AlligatorSvg} />;
export const ZaloIcon = () => <Icon component={ZaloSvg} />;
export const SidebarIcon = () => <Icon component={SidebarSvg} />;

export const ICON_MAP = {
  GiraffeIcon: GiraffeSvg,
  SquirrelIcon: SquirrelSvg,
  BearIcon: BearSvg,
  BunnyIcon: BunnySvg,
  BirdIcon: BirdSvg,
  DolphinIcon: DolphinSvg,
  AlligatorIcon: AlligatorSvg,
} as const;

export type IconName = keyof typeof ICON_MAP;
