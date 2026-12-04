import { Alert } from 'antd';
import { Timer } from '@client/shared/components/Timer';
import dayjs from 'dayjs';
import { useCallback, useState } from 'react';

export type Connection = {
  value: string;
  enabled: boolean;
  lastLinkSentAt?: string;
};

type Props = {
  connection?: Connection;
  sendConfirmationEmail: () => void;
};

export function EmailConfirmation(props: Props) {
  return <EmailConfirmationNotice key={props.connection?.lastLinkSentAt} {...props} />;
}

function EmailConfirmationNotice({ connection, sendConfirmationEmail }: Props) {
  const [lastSent, setLastSent] = useState(connection?.lastLinkSentAt);
  const allowedToResend = !lastSent ? true : dayjs().diff(dayjs(lastSent), 'seconds') > 60;

  const sendEmailConfirmationLink = useCallback(() => {
    sendConfirmationEmail();
    setLastSent(new Date().toISOString());
  }, [sendConfirmationEmail]);

  return (
    <Alert
      type="error"
      style={{ margin: '0.5rem 0' }}
      title={
        <div>
          Email is not verified.{' '}
          {allowedToResend && (
            <span style={{ textDecoration: 'underline', cursor: 'pointer' }} onClick={sendEmailConfirmationLink}>
              Send confirmation email?
            </span>
          )}
          {!allowedToResend && (
            <span>
              Send confirmation email in{' '}
              <Timer
                seconds={60 - dayjs().diff(dayjs(lastSent), 'seconds')}
                onElapsed={() => {
                  setLastSent(undefined);
                }}
              />
            </span>
          )}
        </div>
      }
    />
  );
}
