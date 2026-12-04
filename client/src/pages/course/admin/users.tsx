import { Button, Checkbox, Col, Form, Row, Table, Tag, Modal, message } from 'antd';
import { GithubAvatar } from '@client/shared/components/GithubAvatar';
import { ModalForm } from '@client/shared/components/Forms';
import { boolIconRenderer, PersonCell, getColumnSearchProps } from '@client/shared/components/Table';
import { UserSearch } from '@client/shared/components/UserSearch';
import { useCallback, useState, useContext } from 'react';
import { useAsync } from 'react-use';
import { CourseUserDto, CourseUsersApi } from '@client/api';
import { CourseRole } from '@client/services/models';
import { UserService } from '@client/services/user';
import { UserGroupApi, UserGroupDto } from '@client/api';
import { AdminPageLayout } from '@client/shared/components/PageLayout';
import { SessionContext, SessionProvider, useActiveCourseContext } from '@client/modules/Course/contexts';

const userGroupService = new UserGroupApi();
const userService = new UserService();
const courseUserService = new CourseUsersApi();

const rolesColors = new Map([
  ['supervisor', 'purple'],
  ['manager', 'volcano'],
]);

async function loadUsers(searchText: string) {
  return userService.searchUser(searchText);
}

function Page() {
  const { course, courses } = useActiveCourseContext();
  const session = useContext(SessionContext);
  const courseId = course.id;

  const [loading, setLoading] = useState(false);
  const [courseUsers, setCourseUsers] = useState([] as CourseUserDto[]);
  const [userGroups, setUserGroups] = useState<UserGroupDto[] | null>(null);
  const [userModalData, setUserModalData] = useState(null as Partial<CourseUserDto> | null);
  const [groupModalData, setGroupModalData] = useState(null as UserGroupDto[] | null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [users, { data: groups }] = await Promise.all([
        courseUserService.getCourseUsers(courseId),
        session.isAdmin ? userGroupService.getUserGroups() : Promise.resolve({ data: null }),
      ]);
      setCourseUsers(users.data);
      setUserGroups(groups);
    } catch {
      message.error('Something went wrong, please try reloading the page later');
    } finally {
      setLoading(false);
    }
  }, [courseId, session.isAdmin]);

  useAsync(loadData, [courseId]);

  const handleAddUser = () => {
    setUserModalData({});
  };

  const handleAddGroup = () => {
    setGroupModalData(userGroups);
  };

  const handleEditItem = (record: CourseUserDto) => {
    setUserModalData(record);
  };

  const handleUserModalSubmit = async (values: CourseUserDto) => {
    const record = createRecord(values);
    await courseUserService.putCourseUser(courseId, values.githubId, record);

    setUserModalData(null);
    loadData();
  };

  const handleGroupModalSubmit = async (values: UserGroupDto[]) => {
    const records = createRecords(values);
    await courseUserService.putCourseUsers(courseId, records);

    setGroupModalData(null);
    loadData();
  };

  const renderUserModal = (modalData: Partial<CourseUserDto> | null) => {
    if (!modalData) {
      return null;
    }
    return (
      <ModalForm
        getInitialValues={getInitialValues}
        data={modalData}
        title="Course User"
        submit={handleUserModalSubmit}
        cancel={() => setUserModalData(null)}
      >
        <Form.Item name="githubId" label="User" rules={[{ required: true, message: 'Please select an user' }]}>
          <UserSearch keyField="githubId" searchFn={loadUsers} />
        </Form.Item>

        <Row gutter={24}>
          <Col span={8}>
            <Form.Item name="isManager" valuePropName="checked">
              <Checkbox>Manager</Checkbox>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="isSupervisor" valuePropName="checked">
              <Checkbox>Supervisor</Checkbox>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="isDementor" valuePropName="checked">
              <Checkbox>Dementor</Checkbox>
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="isActivist" valuePropName="checked">
              <Checkbox>Activist</Checkbox>
            </Form.Item>
          </Col>
        </Row>
      </ModalForm>
    );
  };

  return (
    <AdminPageLayout loading={loading} courses={courses} showCourseName>
      {session.isAdmin && (
        <Button type="primary" onClick={handleAddGroup}>
          Add Group
        </Button>
      )}
      <Button type="link" onClick={handleAddUser}>
        Add User
      </Button>
      <Table
        rowKey="id"
        pagination={{ pageSize: 100 }}
        size="small"
        dataSource={courseUsers}
        columns={getColumns(handleEditItem)}
      />
      {renderUserModal(userModalData)}
      {groupModalData && (
        <GroupModal
          modalData={groupModalData}
          onCancel={() => setGroupModalData(null)}
          onSubmit={handleGroupModalSubmit}
        />
      )}
    </AdminPageLayout>
  );
}

const GroupModal = ({
  modalData,
  onCancel,
  onSubmit,
}: {
  modalData: UserGroupDto[];
  onCancel: () => void;
  onSubmit: (groups: UserGroupDto[]) => void;
}) => {
  const [selectedGroups, setSelectedGroups] = useState<UserGroupDto[] | null>(null);
  return (
    <Modal
      width={800}
      style={{ top: 20 }}
      open={true}
      onCancel={onCancel}
      onOk={() => onSubmit(selectedGroups!)}
      okButtonProps={{ disabled: !selectedGroups }}
    >
      <Table
        rowSelection={{
          onChange: (_: React.Key[], selectedRows: UserGroupDto[]) => {
            setSelectedGroups(selectedRows);
          },
          type: 'checkbox',
        }}
        columns={[
          {
            title: 'Name',
            dataIndex: 'name',
          },
          {
            title: 'Users',
            dataIndex: 'users',
            render: (_: unknown, record: UserGroupDto) => (
              <>
                {record.users.map(user => (
                  <Tag key={user.id} style={{ padding: 3, margin: 3 }}>
                    <GithubAvatar size={24} githubId={user.githubId} />
                    &nbsp;{user.name} ({user.githubId})
                  </Tag>
                ))}
              </>
            ),
          },
          {
            title: 'Roles',
            dataIndex: 'roles',
            render: (_: unknown, record: UserGroupDto) => (
              <>
                {record.roles.map(role => (
                  <Tag key={role} style={{ padding: 3, margin: 3 }} color={rolesColors.get(role)}>
                    {role}
                  </Tag>
                ))}
              </>
            ),
          },
        ]}
        dataSource={modalData}
        rowKey="id"
        pagination={false}
      />
    </Modal>
  );
};

function getColumns(handleEditItem: (record: CourseUserDto) => void) {
  return [
    { title: 'User Id', dataIndex: 'id' },
    {
      title: 'User',
      dataIndex: 'name',
      render: (_: unknown, record: CourseUserDto) => <PersonCell value={record} />,
      ...getColumnSearchProps(['githubId', 'name']),
    },

    {
      title: 'Manager',
      dataIndex: 'isManager',
      render: boolIconRenderer,
    },
    {
      title: 'Supervisor',
      dataIndex: 'isSupervisor',
      render: boolIconRenderer,
    },
    {
      title: 'Dementor',
      dataIndex: 'isDementor',
      render: boolIconRenderer,
    },
    {
      title: 'Activist',
      dataIndex: 'isActivist',
      render: boolIconRenderer,
    },
    {
      title: 'Actions',
      dataIndex: 'actions',
      render: (_: unknown, record: CourseUserDto) => (
        <>
          <a onClick={() => handleEditItem(record)}>Edit</a>{' '}
        </>
      ),
    },
  ];
}

function createRecord(values: CourseUserDto) {
  const data = {
    isManager: values.isManager,
    isSupervisor: values.isSupervisor,
    isDementor: values.isDementor,
    isActivist: values.isActivist,
  };
  return data;
}

function createRecords(groups: UserGroupDto[]) {
  const data = groups.reduce(
    (users, group) => {
      group.users.forEach(({ id }) => {
        const user = users[id] ?? {
          isManager: false,
          isSupervisor: false,
          isDementor: false,
          isActivist: false,
        };

        users[id] = user;
        users[id].isManager = user.isManager || group.roles.includes(CourseRole.Manager) || false;
        users[id].isSupervisor = user.isSupervisor || group.roles.includes(CourseRole.Supervisor);
        users[id].isDementor = user.isDementor || group.roles.includes(CourseRole.Dementor);
        users[id].isActivist = user.isActivist || group.roles.includes(CourseRole.Activist);
      });
      return users;
    },
    {} as Pick<CourseUserDto, 'isManager' | 'isSupervisor' | 'isDementor' | 'isActivist'>[],
  );
  return Object.entries(data).map(([id, roles]) => ({ ...roles, userId: Number(id) }));
}

function getInitialValues(modalData: Partial<CourseUserDto> | UserGroupDto[]) {
  return modalData;
}

export default function CourseAdminUsersRoute() {
  return (
    <SessionProvider allowedRoles={[CourseRole.Manager]}>
      <Page />
    </SessionProvider>
  );
}
