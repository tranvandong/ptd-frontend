import { theme } from "antd";
import { useContext } from "react";
import { ColorModeContext } from "../contexts/color-mode";
import { ToastContainer } from "react-toastify";

export const AppToast = () => {
  const { token } = theme.useToken();
  const { mode } = useContext(ColorModeContext);

  return (
    <ToastContainer
      theme={mode === "dark" ? "dark" : "light"}
      position="top-right"
      toastStyle={{
        background: token.colorBgElevated,
        color: token.colorText,
      }}
    />
  );
};
