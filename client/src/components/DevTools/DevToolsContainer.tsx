import { Button, Card, FloatButton } from 'antd';
import { CSSProperties, ReactNode, useState } from 'react';
import { BugOutlined, CloseOutlined } from '@ant-design/icons';
import DevToolsUsers from '@client/components/DevTools/DevToolsUsers';
import DevToolsCurrentUser from '@client/components/DevTools/DevToolsCurrentUser';

const STYLE: CSSProperties = {
  position: 'fixed',
  bottom: '2rem',
  right: '2rem',
};

const TABS = [
  {
    key: 'users',
    tab: 'Users',
  },
  {
    key: 'currentUser',
    tab: 'Current user session',
  },
];

export function DevToolsContainer({ children }: { children?: ReactNode }) {
  const [visible, setVisible] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'users' | 'currentUser'>('users');

  function toggleVisible() {
    setVisible(prev => !prev);
  }

  function onTabChange(key: string) {
    if (key === 'users' || key === 'currentUser') {
      setActiveTab(key);
    }
  }

  const tabContent = {
    users: <DevToolsUsers />,
    currentUser: <DevToolsCurrentUser />,
  } satisfies Record<string, ReactNode>;

  return (
    <>
      {children}
      {!visible ? (
        <FloatButton shape="circle" type="primary" icon={<BugOutlined />} onClick={toggleVisible} style={STYLE} />
      ) : (
        <Card
          title="Dev tools"
          tabList={TABS}
          activeTabKey={activeTab}
          onTabChange={onTabChange}
          extra={<Button type="link" icon={<CloseOutlined />} onClick={toggleVisible} />}
          style={{
            ...STYLE,
            width: '40rem',
            height: '27rem',
          }}
        >
          {tabContent[activeTab]}
        </Card>
      )}
    </>
  );
}
