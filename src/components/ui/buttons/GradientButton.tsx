import { createStyles } from "antd-style";
import { Button, ButtonProps, ConfigProvider } from "antd";

const useStyle = createStyles(({ prefixCls, css, token }) => ({
  linearGradientButton: css`
    &.${prefixCls}-btn-primary:not([disabled]):not(
        .${prefixCls}-btn-dangerous
      ) {
      > span {
        position: relative;
      }

      &::before {
        content: "";
        background: linear-gradient(
          135deg,
          ${token.colorPrimary},
          ${token.colorPrimaryBorderHover}
        );
        position: absolute;
        inset: -1px;
        opacity: 1;
        transition: all 0.3s;
        border-radius: inherit;
      }

      &:hover::before {
        opacity: 0;
      }
    }
  `,
}));

const GradientButton = ({ children, ...props }: ButtonProps) => {
  const { styles } = useStyle();

  return (
    <ConfigProvider button={{ className: styles.linearGradientButton }}>
      <Button type="primary" {...props}>
        {children}
      </Button>
    </ConfigProvider>
  );
};

export default GradientButton;