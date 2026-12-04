import { message } from 'antd';
import { DislikeOutlined, HourglassOutlined, LikeOutlined } from '@ant-design/icons';
import { Button, Col, Row, Select, Statistic, Table, Typography } from 'antd';
import { RegistryApi, UpdateRegistrationsDtoStatusEnum } from '@client/api';
import { GithubUserLink } from '@client/shared/components/GithubUserLink';
import { stringSorter } from '@client/shared/components/Table';
import { useState } from 'react';
import { formatMonthFriendly } from '@client/services/formatter';
import { Course, CourseRole } from '@client/services/models';
import { AdminPageLayout } from '@client/shared/components/PageLayout';
import { SessionProvider, useActiveCourseContext } from '@client/modules/Course/contexts';

const defaultRowGutter = 24;
const PAGINATION = 200;
const registryApi = new RegistryApi();
const DEFAULT_STATISTICS = { approved: 0, rejected: 0, pending: 0 };

type Stats = {
  approved: number;
  rejected: number;
  pending: number;
};

interface Registration {
  id: number;
  status: string;
  city: string | null;
  maxStudentsLimit?: number;
  isFromEpam: boolean;
  user: {
    name: string;
    profileUrl: string;
  };
  githubId: string;
}

function Page() {
  const { courses } = useActiveCourseContext();
  const [activeCourses] = useState((courses || []).filter((course: Course) => !course.completed && !course.inviteOnly));
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Registration[]>([]);
  const [stats, setStats] = useState(DEFAULT_STATISTICS as Stats);
  const [courseId, setCourseId] = useState(null as number | null);

  const changeSelection = (_: unknown, selectedRows: Registration[]) => {
    setSelectedIds(selectedRows.map(row => row.id));
  };

  const handleCourseChange = async (id: number | string) => {
    const courseId = Number(id);
    setCourseId(courseId);

    const { data: registrations } = await registryApi.getRegistrations('mentor', courseId);
    const statistics = { ...DEFAULT_STATISTICS };

    for (const registration of registrations) {
      switch (registration.status) {
        case 'approved':
          statistics.approved += 1;
          break;
        case 'rejected':
          statistics.rejected += 1;
          break;
        case 'pending':
          statistics.pending += 1;
          break;
      }
    }
    setLoading(false);
    const data = registrations.map(registration => {
      const { user, id, status, attributes } = registration;
      const {
        firstName,
        lastName,
        githubId,
        contactsEpamEmail,
        locationName: city,
      } = user || {
        firstName: '',
        lastName: '',
        githubId: '',
        contactsEpamEmail: '',
        locationName: '',
      };

      return {
        id,
        status,
        githubId,
        maxStudentsLimit:
          'maxStudentsLimit' in attributes && typeof attributes.maxStudentsLimit === 'number'
            ? attributes.maxStudentsLimit
            : undefined,
        user: { name: `${firstName} ${lastName}`, profileUrl: `/profile?githubId=${githubId}` },
        isFromEpam: !!contactsEpamEmail,
        city,
      };
    });
    setData(data);
    setSelectedIds([]);
    setStats(statistics);
  };

  const handleSubmit = async (status: UpdateRegistrationsDtoStatusEnum) => {
    if (selectedIds.length) {
      try {
        setLoading(true);
        await registryApi.updateRegistrations({ ids: selectedIds, status });
        await handleCourseChange(courseId as number);
      } catch {
        message.error('Failed to update registrations.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleApprove = () => handleSubmit('approved');

  const handleReject = () => handleSubmit('rejected');

  const [description] = activeCourses.filter(c => c.id === courseId).map(c => c.description);
  const rowSelection = { onChange: changeSelection };

  return (
    <AdminPageLayout title="Registrations" loading={loading} courses={courses}>
      <Col>
        <Row gutter={defaultRowGutter}>
          <Col>
            <Select style={{ width: 300 }} placeholder="Select a course..." onChange={handleCourseChange}>
              {activeCourses.map(course => (
                <Select.Option key={course.id} value={course.id}>
                  {course.name}{' '}
                  {`(${course.discipline?.name ? `${course.discipline.name}, ` : ''}${formatMonthFriendly(
                    course.startDate,
                  )})`}
                </Select.Option>
              ))}
            </Select>
            <Typography.Paragraph type="secondary">{description}</Typography.Paragraph>
          </Col>
        </Row>
        {courseId && (
          <Row gutter={defaultRowGutter}>
            <Col span={12}>
              <Button type="primary" onClick={handleApprove}>
                Approve
              </Button>
              <span>&nbsp;</span>
              <Button danger onClick={handleReject}>
                Reject
              </Button>
            </Col>
            <Col span={4}>
              <Statistic
                title="Approved"
                value={stats.approved}
                styles={{ content: { color: '#3f8600' } }}
                prefix={<LikeOutlined />}
              />
            </Col>
            <Col span={4}>
              <Statistic
                title="Rejected"
                value={stats.rejected}
                styles={{ content: { color: '#cf1322' } }}
                prefix={<DislikeOutlined />}
              />
            </Col>
            <Col span={4}>
              <Statistic title="Pending" value={stats.pending} prefix={<HourglassOutlined />} />
            </Col>
          </Row>
        )}
        {courseId && (
          <Table<Registration>
            bordered
            pagination={{ pageSize: PAGINATION }}
            size="small"
            rowKey="id"
            dataSource={data}
            rowSelection={rowSelection}
            columns={[
              {
                title: 'Name',
                dataIndex: 'lastName',
                key: 'lastName',
                width: 150,
                sorter: stringSorter('lastName'),
                render: (_: unknown, record: Registration) => <a href={record.user.profileUrl}>{record.user.name}</a>,
              },
              {
                title: 'GitHub',
                dataIndex: 'githubId',
                key: 'githubId',
                width: 100,
                sorter: stringSorter('githubId'),
                render: (value: string) => <GithubUserLink value={value} />,
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                sorter: stringSorter('status'),
                width: 50,
              },
              {
                title: 'City',
                dataIndex: 'city',
                key: 'city',
                width: 50,
              },
              {
                title: 'Max students amount',
                dataIndex: 'maxStudentsLimit',
                key: 'maxStudentsLimit',
                width: 100,
              },
              {
                title: 'From EPAM',
                dataIndex: 'isFromEpam',
                key: 'isFromEpam',
                width: 30,
                render: (value: boolean) => (value ? 'Y' : 'N'),
              },
            ]}
          />
        )}
      </Col>
    </AdminPageLayout>
  );
}

export default function AdminRegistrationsRoute() {
  return (
    <SessionProvider allowedRoles={[CourseRole.Manager, CourseRole.Supervisor]}>
      <Page />
    </SessionProvider>
  );
}
