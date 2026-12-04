import { Alert, Button, Form, Modal, Result, Spin } from 'antd';
import { useEffect } from 'react';
type Props<Data extends object, Values extends object> = {
  data: Data | null | undefined;
  title?: string;
  submit: (values: Values) => void;
  close: (event: React.MouseEvent<HTMLElement>) => void;
  onChange?: (values: Values) => void;
  getInitialValues?: (data: Data) => Partial<Values>;
  children: React.ReactNode;
  loading?: boolean;
  submitted?: boolean;
  successText?: string;
  errorText?: string;
  open?: boolean;
};

export function ModalSubmitForm<Data extends object, Values extends object = Data>({
  data,
  title,
  submit,
  close,
  onChange,
  getInitialValues,
  children,
  loading,
  submitted,
  successText,
  errorText,
  open,
}: Props<Data, Values>) {
  const [form] = Form.useForm();
  const selectedSolutionUrl = data && 'selectedSolutionUrl' in data ? data.selectedSolutionUrl : undefined;

  useEffect(() => {
    if (typeof selectedSolutionUrl === 'string') {
      form.setFieldValue('url', selectedSolutionUrl);
    }
  }, [selectedSolutionUrl, form]);

  if (data == null) {
    return null;
  }

  const initialValues = getInitialValues ? getInitialValues?.(data) : data;

  function onSubmit(): ((e: React.MouseEvent<HTMLElement, MouseEvent>) => void) | undefined {
    return async e => {
      e.preventDefault();
      const values = await form.validateFields().catch(() => null);
      if (values == null) {
        return;
      }
      submit(values);
    };
  }

  return (
    <Modal
      open={open ?? true}
      footer={submitted ? null : undefined}
      title={title}
      okText="Submit"
      onOk={onSubmit()}
      onCancel={e => {
        close(e);
        form.resetFields();
      }}
    >
      <Spin spinning={loading ?? false}>
        {errorText ? <Alert style={{ marginBottom: 16 }} title={errorText} type="error" showIcon /> : null}
        {submitted ? (
          <Result
            status="success"
            title="Success"
            subTitle={successText ?? 'Successfully submitted'}
            extra={[
              <Button style={{ minWidth: 80 }} onClick={close} type="primary" key="ok">
                Ok
              </Button>,
            ]}
          />
        ) : (
          <Form
            onValuesChange={() => onChange?.(form.getFieldsValue())}
            form={form}
            initialValues={initialValues}
            layout="vertical"
          >
            {children}
          </Form>
        )}
      </Spin>
    </Modal>
  );
}
