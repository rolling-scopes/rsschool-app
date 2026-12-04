import { useEffect } from 'react';
import { Input, Form, Button, Typography } from 'antd';
import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Props = {
  historicalCommentSelected?: string;
};

export default function MarkdownInput({ historicalCommentSelected }: Props) {
  const [previewVisible, setPreviewVisible] = useState(false);
  const form = Form.useFormInstance<{ comment: string }>();
  const text = Form.useWatch('comment', form) ?? '';

  useEffect(() => {
    if (historicalCommentSelected) {
      form.setFieldValue('comment', historicalCommentSelected);
    }
  }, [historicalCommentSelected, form]);

  const toggleView = () => {
    setPreviewVisible(!previewVisible);
  };

  const resetText = () => {
    setPreviewVisible(false);
  };

  const renderComment = () => {
    return (
      <Typography.Paragraph type="danger">
        {!text ? 'Please leave a comment' : 'Please leave a detailed comment'}
      </Typography.Paragraph>
    );
  };

  const link = (
    <span style={{ marginLeft: '20px' }}>
      <a
        target="_blank"
        href="https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax"
        rel="noreferrer"
      >
        About markdown
      </a>
    </span>
  );

  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ display: previewVisible ? 'none' : 'block' }}>
        <Form.Item
          name="comment"
          label="Comment (markdown syntax is supported)"
          rules={[{ required: true, message: 'Please leave a detailed comment', min: 30 }]}
          onReset={resetText}
        >
          <Input.TextArea rows={5} />
        </Form.Item>
        <Button onClick={toggleView}>Preview</Button> {link}
      </div>
      {previewVisible ? (
        <div>
          <div>
            <Typography.Text>
              <ReactMarkdown rehypePlugins={[remarkGfm]}>{text}</ReactMarkdown>
            </Typography.Text>
          </div>
          {(!text || text?.length < 30) && renderComment()}
          <Button onClick={toggleView}>Write</Button> {link}
        </div>
      ) : (
        ''
      )}
    </div>
  );
}
