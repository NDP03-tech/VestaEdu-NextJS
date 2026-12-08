import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Upload,
  message,
  Space,
  Image,
  Card,
  Tag,
  Popconfirm,
  Tooltip,
  Typography,
  Row,
  Col,
  Badge,
  Select,
} from "antd";

import {
  UploadOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  EyeOutlined,
  PhoneOutlined,
  MailOutlined,
  FacebookFilled,
  TwitterSquareFilled,
  LinkedinFilled,
} from "@ant-design/icons";

import config from "../../config";
import RichTextEditor from "../../components/Editor/RichTextEditor";
import apiClient from "../../services/apiClient";
import { unwrapApiData, unwrapApiList } from "../../utils/apiResponse";
import { optimizeImageForUpload } from "../../utils/optimizeImageForUpload";
import { getOptimizedImageUrl } from "../../utils/getOptimizedImageUrl";

const { Title, Text } = Typography;
const { Option } = Select;

const AdminInstructor = () => {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [previewModal, setPreviewModal] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const imageValue = Form.useWatch("image", form);
  const [bioContent, setBioContent] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const f = data.filter(
      (i) =>
        i.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        i.designation?.toLowerCase().includes(searchText.toLowerCase())
    );
    setFiltered(f);
  }, [searchText, data]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get(`${config.API_URL}/api/instructors`);
      const arr = unwrapApiList(res.data);
      setData(arr);
      setFiltered(arr);
    } catch {
      message.error("Load instructor failed");
    } finally {
      setLoading(false);
    }
  };

  // upload image
  const uploadToServer = async (file) => {
    const optimizedFile = await optimizeImageForUpload(file);
    if (optimizedFile.size > 20 * 1024 * 1024) {
      throw new Error("Image is still larger than 20 MB after optimization.");
    }
    const fd = new FormData();
    fd.append("file", optimizedFile);

    const res = await apiClient.post(`${config.API_URL}/api/upload-media`, fd);
    const data = unwrapApiData(res.data);
    const url = data.url ?? data.fileUrl;
    if (!url) throw new Error("Upload completed but the server returned no image URL");
    return url;
  };

  const handleUpload = async ({ file, onSuccess, onError }) => {
    setImageUploading(true);
    try {
      const url = await uploadToServer(file);
      form.setFieldValue("image", url);
      onSuccess({ url });
      message.success("Image uploaded");
    } catch (error) {
      message.error(
        error.response?.data?.message || error.message || "Image upload failed",
      );
      onError(error);
    } finally {
      setImageUploading(false);
    }
  };

  const handleSubmit = async () => {
    if (imageUploading) {
      message.warning("Please wait for the image upload to finish.");
      return;
    }
    setSubmitting(true);
    try {
      const values = await form.validateFields();
      values.bio = bioContent || "";

      const url = editingId
        ? `${config.API_URL}/api/instructors/${editingId}`
        : `${config.API_URL}/api/instructors`;

      if (editingId) {
        await apiClient.put(url, values);
      } else {
        await apiClient.post(url, values);
      }

      message.success(editingId ? "Instructor updated" : "Instructor created");
      await fetchData();
      setShowModal(false);
      form.resetFields();
      setBioContent("");
      setEditingId(null);
    } catch (error) {
      // Ant Design already renders field-level validation errors in the form.
      if (error?.errorFields) return;
      message.error(
        error.response?.data?.message ||
          error.response?.data?.errors?.[0]?.message ||
          error.message ||
          "Could not save instructor",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (id) => {
    const res = await apiClient.get(`${config.API_URL}/api/instructors/${id}`);
    const item = unwrapApiData(res.data);

    form.setFieldsValue(item);
    setBioContent(item.bio || "");
    setEditingId(id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    await apiClient.delete(`${config.API_URL}/api/instructors/${id}`);
    fetchData();
  };

  const columns = [
    {
      title: "No",
      render: (_, __, i) => (
        <Badge count={i + 1} style={{ background: "var(--va-brand)" }} />
      ),
      width: 60,
    },
    {
      title: "Instructor",
      render: (_, r) => (
        <Space>
          <Image
            src={getOptimizedImageUrl(r.image, 160)}
            width={50}
            height={50}
            preview={false}
          />
          <div>
            <Text strong>{r.name}</Text>
            <br />
            <Text type="secondary">{r.designation}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: "Contact",
      render: (_, r) => (
        <Space direction="vertical">
          {r.email && (
            <Text>
              <MailOutlined /> {r.email}
            </Text>
          )}
          {r.phone && (
            <Text>
              <PhoneOutlined /> {r.phone}
            </Text>
          )}
        </Space>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (s) =>
        s === "active" ? <Tag color="green">Active</Tag> : <Tag>Inactive</Tag>,
    },
    {
      title: "Actions",
      render: (_, r) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() => {
              setPreviewItem(r);
              setPreviewModal(true);
            }}
          />
          <Button
            type="primary"
            icon={<EditOutlined />}
            onClick={() => handleEdit(r.id)}
          />
          <Popconfirm title="Delete?" onConfirm={() => handleDelete(r.id)}>
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Row justify="space-between">
          <Title level={3}>Instructor Management</Title>

          <Space>
            <Input
              placeholder="Search..."
              prefix={<SearchOutlined />}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setShowModal(true);
                setEditingId(null);
                setBioContent("");
                form.resetFields();
              }}
            >
              Add Instructor
            </Button>
          </Space>
        </Row>
      </Card>

      <Card style={{ marginTop: 20 }}>
        <Table
          columns={columns}
          dataSource={filtered}
          rowKey="id"
          loading={loading}
        />
      </Card>

      {/* MODAL CREATE/EDIT */}
      <Modal
        open={showModal}
        onCancel={() => setShowModal(false)}
        onOk={handleSubmit}
        confirmLoading={submitting}
        width={900}
      >
        <Form layout="vertical" form={form}>
          <Form.Item
            name="name"
            label="Name"
            rules={[
              { required: true, whitespace: true, message: "Please enter the instructor name" },
              { max: 50, message: "Name must be 50 characters or fewer" },
            ]}
          >
            <Input maxLength={50} showCount />
          </Form.Item>

          <Form.Item
            name="designation"
            label="Designation"
            rules={[
              { required: true, whitespace: true, message: "Please enter a designation" },
              { max: 255, message: "Designation must be 255 characters or fewer" },
            ]}
          >
            <Input maxLength={255} />
          </Form.Item>

          <Form.Item label="Bio">
            <RichTextEditor value={bioContent} onChange={setBioContent} />
          </Form.Item>

          <Form.Item name="image" label="Image">
            <Upload
              accept="image/jpeg,image/png,image/webp,image/gif"
              customRequest={handleUpload}
              showUploadList={false}
              disabled={imageUploading}
            >
              <Button icon={<UploadOutlined />} loading={imageUploading}>
                {imageUploading ? "Uploading image..." : "Upload"}
              </Button>
            </Upload>
            {imageValue && (
              <Image
                src={getOptimizedImageUrl(imageValue, 360)}
                width={120}
                style={{ marginTop: 12, objectFit: "cover" }}
              />
            )}
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[{ type: "email", message: "Please enter a valid email address" }]}
              >
                <Input type="email" maxLength={255} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="Phone">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="facebook"
            label="Facebook"
            rules={[{ type: "url", message: "Please enter a complete URL starting with https://" }]}
          >
            <Input type="url" placeholder="https://..." />
          </Form.Item>

          <Form.Item
            name="twitter"
            label="Twitter"
            rules={[{ type: "url", message: "Please enter a complete URL starting with https://" }]}
          >
            <Input type="url" placeholder="https://..." />
          </Form.Item>

          <Form.Item
            name="linkedin"
            label="Linkedin"
            rules={[{ type: "url", message: "Please enter a complete URL starting with https://" }]}
          >
            <Input type="url" placeholder="https://..." />
          </Form.Item>

          <Form.Item name="status" label="Status" initialValue="active">
            <Select>
              <Option value="active">active</Option>
              <Option value="inactive">inactive</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* PREVIEW */}
      <Modal
        open={previewModal}
        onCancel={() => setPreviewModal(false)}
        footer={null}
      >
        {previewItem && (
          <div style={{ textAlign: "center" }}>
            <Image src={getOptimizedImageUrl(previewItem.image, 640)} width={200} />

            <Title level={3}>{previewItem.name}</Title>
            <Text>{previewItem.designation}</Text>

            <div style={{ marginTop: 10 }}>
              {previewItem.email && (
                <div>
                  <MailOutlined /> {previewItem.email}
                </div>
              )}

              {previewItem.phone && (
                <div>
                  <PhoneOutlined /> {previewItem.phone}
                </div>
              )}
            </div>

            <Space size={16} style={{ marginTop: 15 }}>
              {previewItem.facebook && (
                <a href={previewItem.facebook} target="_blank">
                  <FacebookFilled style={{ fontSize: 24 }} />
                </a>
              )}
              {previewItem.twitter && (
                <a href={previewItem.twitter} target="_blank">
                  <TwitterSquareFilled style={{ fontSize: 24 }} />
                </a>
              )}
              {previewItem.linkedin && (
                <a href={previewItem.linkedin} target="_blank">
                  <LinkedinFilled style={{ fontSize: 24 }} />
                </a>
              )}
            </Space>

            {previewItem.bio && (
              <div
                style={{ marginTop: 20, textAlign: "left" }}
                dangerouslySetInnerHTML={{ __html: previewItem.bio }}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminInstructor;
