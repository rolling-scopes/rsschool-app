import { ButtonProps, Form, Modal, Spin } from 'antd';
import { FormInstance } from 'antd/es/form/Form';
import React from 'react';

type Props<T, Values extends object, Initial extends object> = React.PropsWithChildren<{
  data: T;
  title?: string;
  submit: (values: Values) => void;
  cancel: (event: React.MouseEvent<HTMLElement>) => void;
  onChange?: (values: Values) => void;
  getInitialValues?: (data: T) => Initial;
  loading?: boolean;
  okText?: string;
  form?: FormInstance<Values>;
  okButtonProps?: ButtonProps;
}>;

export function ModalForm<T extends object, Values extends object = T, Initial extends object = Partial<Values>>(
  props: Props<T, Values, Initial>,
) {
  const antForm = Form.useForm<Values>()[0];
  const form = props.form || antForm;

  if (props.data == null) {
    return null;
  }
  const initialValues = props.getInitialValues ? props.getInitialValues?.(props.data) : props.data;
  return (
    <Modal
      style={{ top: 20 }}
      width={700}
      open={true}
      title={props.title}
      okText={props.okText ?? 'Save'}
      mask={{ closable: false }}
      onOk={async e => {
        e.preventDefault();
        const values = await form.validateFields().catch(() => null);
        if (values == null) {
          return;
        }
        props.submit(values);
      }}
      okButtonProps={{ disabled: props.loading, ...props.okButtonProps }}
      onCancel={e => {
        if (form.isFieldsTouched()) {
          Modal.confirm({
            title: 'Are you sure you want to discard changes?',
            content: 'You will lose all unsaved changes.',
            okText: 'Yes, discard',
            cancelText: 'Keep editing',
            okButtonProps: { danger: true },
            onOk: () => {
              props.cancel(e);
              form.resetFields();
            },
          });
        } else {
          props.cancel(e);
          form.resetFields();
        }
      }}
    >
      <Spin spinning={props.loading ?? false}>
        <Form
          layout="vertical"
          onValuesChange={() => props.onChange?.(form.getFieldsValue())}
          form={form}
          initialValues={initialValues}
        >
          {props.children}
        </Form>
      </Spin>
    </Modal>
  );
}
