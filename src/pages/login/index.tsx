import { useLogin } from "@refinedev/core";
import {
  Row,
  Col,
  Layout as AntdLayout,
  Card,
  Typography,
  Form,
  Input,
  Flex,
  theme,
  Checkbox,
} from "antd";
import "./styles.css";
import { GradientButton } from "../../components/ui/buttons";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { useContext } from "react";
import { ColorModeContext } from "../../contexts/color-mode";
import { useAppSettings } from "../../providers/AppSetting";

const { Title } = Typography;
const { useToken } = theme;

export interface ILoginForm {
  username: string;
  password: string;
  remember: boolean;
}

export const Login: React.FC = () => {
  const { token } = useToken();
  const { mode } = useContext(ColorModeContext);
  const { settings } = useAppSettings();
  const { mutate: login } = useLogin<ILoginForm>({});

  const CardTitle = (
    <Title level={3} style={{ textAlign: "center" }}>
      Đăng nhập
    </Title>
  );

  return (
    <AntdLayout className="layout">
      <Row
        justify="center"
        align="middle"
        style={{
          height: "100vh",
        }}
      >
        <Col xs={22}>
          <div className="container">
            <Flex vertical align="center">
              <img
                src="/images/logo.png"
                alt="ai-crm logo"
                width={80}
                style={{ marginBottom: 14 }}
              />
              <h1 style={{ color: token.colorPrimary, marginBottom: 26 }}>
                {settings.siteName}
              </h1>
            </Flex>
            <Card
              title={CardTitle}
              style={{
                paddingTop: 32,
                paddingBottom: 32,
                background: mode === "dark" ? "#1e1e1e" : "#fff",
              }}
              styles={{ header: { borderBottom: 0 } }}
              // bordered={false}
              className="glass-card"
            >
              <Form<ILoginForm>
                layout="vertical"
                onFinish={login}
                requiredMark={false}
                initialValues={{
                  remember: false,
                }}
              >
                <Form.Item
                  name="username"
                  label="Tài khoản"
                  rules={[{ required: true, message: "" }]}
                  validateStatus=""
                  style={{ marginBottom: "16px" }}
                >
                  <Input
                    size="large"
                    placeholder="Tài khoản"
                    prefix={
                      <UserOutlined
                        style={{ color: "#c0c0c0", marginRight: 8 }}
                      />
                    }
                    variant="filled"
                  />
                </Form.Item>
                <Form.Item
                  name="password"
                  label="Mật khẩu"
                  rules={[{ required: true, message: "" }]}
                  validateStatus=""
                  style={{ marginBottom: "16px" }}
                >
                  <Input.Password
                    type="password"
                    placeholder="●●●●●●●●"
                    size="large"
                    prefix={
                      <LockOutlined
                        style={{ color: "#c0c0c0", marginRight: 8 }}
                      />
                    }
                    variant="filled"
                  />
                </Form.Item>
                <div style={{ marginBottom: "12px" }}>
                  <Form.Item name="remember" valuePropName="checked" noStyle>
                    <Checkbox
                      style={{
                        fontSize: "12px",
                      }}
                    >
                      Remember me
                    </Checkbox>
                  </Form.Item>

                  <a
                    style={{
                      float: "right",
                      fontSize: "12px",
                    }}
                    href="#"
                  >
                    Forgot password?
                  </a>
                </div>
                <GradientButton
                  type="primary"
                  size="large"
                  htmlType="submit"
                  block
                >
                  Đăng nhập
                </GradientButton>
              </Form>
              {/* <div style={{ marginTop: 8 }}>
                <Text style={{ fontSize: 12 }}>
                  Don’t have an account?{" "}
                  <a href="#" style={{ fontWeight: "bold" }}>
                    Sign up
                  </a>
                </Text>
              </div> */}
            </Card>
          </div>
        </Col>
      </Row>
    </AntdLayout>
  );
};
