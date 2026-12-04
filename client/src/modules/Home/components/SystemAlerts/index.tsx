import { Alert } from 'antd';
import type { AlertDto } from '@client/api';

type Props = {
  alerts: AlertDto[];
};

export function SystemAlerts({ alerts }: Props) {
  return (
    <>
      {alerts.map(({ text, type }) => {
        const alertType = type === 'warn' ? 'warning' : type;
        return (
          <Alert
            key={text}
            style={{ margin: '8px 0' }}
            type={alertType === 'success' || alertType === 'error' || alertType === 'warning' ? alertType : 'info'}
            showIcon
            title={text}
          />
        );
      })}
    </>
  );
}
