import { useEffect, useState } from "react";

import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Row,
  Select,
  Space,
  Spin,
  Switch,
  Typography,
  message,
} from "antd";

import {
  BellOutlined,
  MedicineBoxOutlined,
  SaveOutlined,
  SettingOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

import { useTheme } from "../context/useTheme";

import {
  settingsApi,
  type HospitalSettings,
} from "../services/settingsApi";

const { Title, Text } = Typography;

export default function Settings() {
  const [form] = Form.useForm<HospitalSettings>();

  const [messageApi, contextHolder] =
    message.useMessage();

  const { darkMode, setDarkMode } = useTheme();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [emailNotifications, setEmailNotifications] =
    useState(false);

  const [appointmentReminders, setAppointmentReminders] =
    useState(false);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      setLoading(true);
      setError("");

      try {
        const settings = await settingsApi.get();

        if (!active) return;

        form.setFieldsValue(settings);

        setEmailNotifications(
          settings.emailNotifications
        );

        setAppointmentReminders(
          settings.appointmentReminders
        );
      } catch (error) {
        if (!active) return;

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load settings"
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      active = false;
    };
  }, [form, reloadKey]);

  async function handleSave() {
    let values: HospitalSettings;

    try {
      values = await form.validateFields();
    } catch {
      messageApi.warning(
        "Please check the hospital information"
      );
      return;
    }

    setSaving(true);

    try {
      const updated = await settingsApi.update({
        ...values,
        emailNotifications,
        appointmentReminders,
      });

      form.setFieldsValue(updated);

      setEmailNotifications(
        updated.emailNotifications
      );

      setAppointmentReminders(
        updated.appointmentReminders
      );

      messageApi.success(
        "Settings saved successfully"
      );
    } catch (error) {
      messageApi.error(
        error instanceof Error
          ? error.message
          : "Unable to save settings"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {contextHolder}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Title level={3} className="mb-1!">
            Settings
          </Title>

          <Text type="secondary">
            Manage hospital information and application
            preferences.
          </Text>
        </div>

        <Button
          icon={<ReloadOutlined />}
          disabled={loading || saving}
          onClick={() =>
            setReloadKey((previous) => previous + 1)
          }
        >
          Refresh
        </Button>
      </div>

      {error && (
        <Alert
          type="error"
          showIcon
          title="Unable to load settings"
          description={error}
        />
      )}

      <Spin spinning={loading}>
        <div className="space-y-6">
          <Card
            title={
              <Space>
                <MedicineBoxOutlined />
                Hospital Information
              </Space>
            }
          >
            <Form<HospitalSettings>
              form={form}
              layout="vertical"
              disabled={loading || saving || !!error}
            >
              <Row gutter={16}>
                <Col xs={24} md={12}>
                  <Form.Item
                    label="Hospital Name"
                    name="hospitalName"
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: "Enter hospital name",
                      },
                      {
                        max: 150,
                        message: "Maximum 150 characters",
                      },
                    ]}
                  >
                    <Input placeholder="Hospital name" />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    label="Email Address"
                    name="email"
                    rules={[
                      {
                        required: true,
                        message: "Enter email",
                      },
                      {
                        type: "email",
                        message: "Enter a valid email",
                      },
                      { max: 255 },
                    ]}
                  >
                    <Input placeholder="Hospital email" />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    label="Phone Number"
                    name="phone"
                    rules={[
                      {
                        required: true,
                        message: "Enter phone number",
                      },
                      {
                        pattern: /^\+?[0-9 ]{10,16}$/,
                        message: "Enter a valid phone number",
                      },
                    ]}
                  >
                    <Input placeholder="Contact number" />
                  </Form.Item>
                </Col>

                <Col xs={24} md={12}>
                  <Form.Item
                    label="Timezone"
                    name="timezone"
                    rules={[
                      {
                        required: true,
                        message: "Select timezone",
                      },
                    ]}
                  >
                    <Select
                      options={[
                        {
                          value: "Europe/London",
                          label: "Europe/London",
                        },
                        {
                          value: "Asia/Kolkata",
                          label: "Asia/Kolkata",
                        },
                        {
                          value: "UTC",
                          label: "UTC",
                        },
                      ]}
                    />
                  </Form.Item>
                </Col>

                <Col span={24}>
                  <Form.Item
                    label="Hospital Address"
                    name="address"
                    rules={[
                      {
                        required: true,
                        whitespace: true,
                        message: "Enter hospital address",
                      },
                      {
                        max: 2000,
                        message: "Maximum 2000 characters",
                      },
                    ]}
                  >
                    <Input.TextArea rows={3} />
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>

          <Card
            title={
              <Space>
                <BellOutlined />
                Notification Preferences
              </Space>
            }
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <Text strong>Email Notifications</Text>

                <div>
                  <Text type="secondary">
                    Enable email notification preferences.
                  </Text>
                </div>
              </div>

              <Switch
                aria-label="Email notifications"
                checked={emailNotifications}
                onChange={setEmailNotifications}
                disabled={loading || saving || !!error}
              />
            </div>

            <Divider />

            <div className="flex items-center justify-between gap-4">
              <div>
                <Text strong>
                  Appointment Reminders
                </Text>

                <div>
                  <Text type="secondary">
                    Enable appointment reminder preferences.
                  </Text>
                </div>
              </div>

              <Switch
                aria-label="Appointment reminders"
                checked={appointmentReminders}
                onChange={setAppointmentReminders}
                disabled={loading || saving || !!error}
              />
            </div>

            <Alert
              className="mt-4"
              type="info"
              showIcon
title="Email notifications and reminders depend on the server configuration. This demonstration uses test email delivery."            />
          </Card>

          <div className="flex justify-end">
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={saving}
              disabled={loading || !!error}
              onClick={() => void handleSave()}
            >
              Save Settings
            </Button>
          </div>
        </div>
      </Spin>

      <Card
        title={
          <Space>
            <SettingOutlined />
            Appearance
          </Space>
        }
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <Text strong>Dark Mode</Text>

            <div>
              <Text type="secondary">
                Switch between light and dark themes.
                Your preference is saved automatically.
              </Text>
            </div>
          </div>

          <Switch
            aria-label="Dark mode"
            checked={darkMode}
            checkedChildren="Dark"
            unCheckedChildren="Light"
            onChange={setDarkMode}
          />
        </div>
      </Card>
    </div>
  );
}