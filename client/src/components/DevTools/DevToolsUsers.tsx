import { message } from 'antd';
import { Button, Flex, Table, Typography } from 'antd';
import { useEffect, useCallback, useMemo, useState } from 'react';
import { DevtoolsApi, DevtoolsUserDto } from '@client/api';
import { useRouter } from 'next/navigation';

const { Text } = Typography;

const devToolsApi = new DevtoolsApi();

export default function DevToolsUsers() {
  const [users, setUsers] = useState<DevtoolsUserDto[]>([]);
  const router = useRouter();

  const loginWithUser = useCallback(
    async (user: DevtoolsUserDto) => {
      try {
        await devToolsApi.getDevUserLogin(user.githubId);
        router.push('/api/v2/auth/github/login');
      } catch {
        message.error('Failed to log in.');
      }
    },
    [router],
  );

  const tableColumns = useMemo(
    () => [
      {
        title: 'id',
        dataIndex: 'id',
        key: 'id',
      },
      {
        title: 'githubId',
        dataIndex: 'githubId',
        key: 'githubId',
      },
      {
        title: 'student',
        dataIndex: 'student',
        key: 'student',
        render: (title: string[]) => (
          <Text ellipsis={{ tooltip: true }} style={{ width: '12ch' }}>
            {title.join(', ')}
          </Text>
        ),
      },
      {
        title: 'mentor',
        dataIndex: 'mentor',
        key: 'mentor',
        render: (title: string[]) => (
          <Text ellipsis={{ tooltip: true }} style={{ width: '12ch' }}>
            {title.join(', ')}
          </Text>
        ),
      },
      {
        title: 'action',
        dataIndex: 'action',
        key: 'action',
        render: (_value: unknown, record: DevtoolsUserDto) => (
          <Button type="link" onClick={() => loginWithUser(record)}>
            Login
          </Button>
        ),
      },
    ],
    [loginWithUser],
  );

  useEffect(() => {
    devToolsApi
      .getDevUsers()
      .then(res => {
        setUsers(res.data);
      })
      .catch(() => message.error('Failed to load users.'));
  }, []);

  return (
    <Flex>
      <Table
        style={{ width: '100%' }}
        size="small"
        bordered={false}
        rowKey="id"
        dataSource={users}
        columns={tableColumns}
        pagination={{
          pageSize: 4,
        }}
      ></Table>
    </Flex>
  );
}
