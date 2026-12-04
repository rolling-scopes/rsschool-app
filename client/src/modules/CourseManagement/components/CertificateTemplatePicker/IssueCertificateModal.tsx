import { Modal } from 'antd';
import { useState } from 'react';
import { CertificateTemplatePicker } from './CertificateTemplatePicker';

type Props = {
  open: boolean;
  studentName?: string;
  onCancel: () => void;
  onSubmit: (templateId: string) => void;
};

export function IssueCertificateModal(props: Props) {
  return <CertificateForm key={String(props.open)} {...props} />;
}

function CertificateForm({ open, studentName, onCancel, onSubmit }: Props) {
  const [templateId, setTemplateId] = useState<string | undefined>(undefined);

  return (
    <Modal
      title={studentName ? `Issue certificate — ${studentName}` : 'Issue certificate'}
      open={open}
      onCancel={onCancel}
      onOk={() => templateId && onSubmit(templateId)}
      okButtonProps={{ disabled: !templateId }}
      okText="Issue"
      width={520}
    >
      <CertificateTemplatePicker value={templateId} onChange={setTemplateId} />
    </Modal>
  );
}
