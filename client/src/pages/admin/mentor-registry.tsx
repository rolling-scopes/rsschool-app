import FileExcelOutlined from '@ant-design/icons/FileExcelOutlined';
import { useRequest } from 'ahooks';
import { Alert, Button, Col, Form, message, notification, Row, Select, Space, Tabs, Tooltip, Typography } from 'antd';
import { useCallback, useContext, useMemo, useState } from 'react';

import { DisciplineDto, DisciplinesApi, MentorRegistryDto } from '@client/api';

import { CommentModal } from '@client/shared/components/CommentModal';
import { ModalForm } from '@client/shared/components/Forms';
import { AdminPageLayout } from '@client/shared/components/PageLayout';
import { tabRenderer } from '@client/components/TabsWithCounter/renderers';
import { SessionContext, SessionProvider } from '@client/modules/Course/contexts';
import {
  CombinedFilter,
  MentorRegistryDeleteModal,
  MentorRegistryResendModal,
  MentorRegistryTable,
  MentorRegistryTableContainer,
  MentorRegistryTabsMode,
  PAGINATION,
} from '@client/modules/MentorRegistry';
import dynamic from 'next/dynamic';
import { CoursesService } from '@client/services/courses';
import { MentorRegistryService } from '@client/services/mentorRegistry';
import { Course, CourseRole } from '@client/services/models';
import styles from './mentor-registry.module.css';

const InviteMentorsModal = dynamic(() => import('@client/modules/MentorRegistry/components/InviteMentorsModal'), {
  ssr: false,
});

type NotificationType = 'success' | 'info' | 'warning' | 'error';

export enum ModalDataMode {
  Invite = 'invite',
  Resend = 'resend',
  Delete = 'delete',
  Comment = 'comment',
  BatchInvite = 'batchInvite',
}

type ModalData =
  | {
      record: MentorRegistryDto;
      mode: Exclude<ModalDataMode, ModalDataMode.BatchInvite>;
    }
  | { mode: ModalDataMode.BatchInvite; record?: undefined };

type FormData = {
  preselectedCourses: number[];
};

const mentorRegistryService = new MentorRegistryService();
const coursesService = new CoursesService();
const disciplinesApi = new DisciplinesApi();

function Page() {
  const session = useContext(SessionContext);

  const [api, contextHolder] = notification.useNotification();

  const [courses, setCourses] = useState<Course[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [data, setData] = useState<MentorRegistryDto[]>([]);

  const [maxStudents, setMaxStudents] = useState(0);
  const [modalData, setModalData] = useState<ModalData | null>(null);
  const [activeTab, setActiveTab] = useState<MentorRegistryTabsMode>(MentorRegistryTabsMode.New);
  const [disciplines, setDisciplines] = useState<DisciplineDto[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [tagFilters, setTagFilters] = useState<string[]>([]);
  const [combinedFilter, setCombinedFilter] = useState<CombinedFilter>({
    preferredCourses: [],
    preselectedCourses: [],
    technicalMentoring: [],
    githubId: [],
    cityName: [],
    status: MentorRegistryTabsMode.New,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState({
    [MentorRegistryTabsMode.New]: 0,
    [MentorRegistryTabsMode.All]: 0,
  });

  const loadDataRequest = useRequest(
    async () => {
      const [mentorRegistryData, courses] = await Promise.all([
        mentorRegistryService.getMentors({
          status: activeTab,
          pageSize: PAGINATION,
          currentPage,
          githubId: combinedFilter.githubId?.[0] ?? undefined,
          cityName: combinedFilter.cityName?.[0] ?? undefined,
          preferedCourses: combinedFilter.preferredCourses?.length
            ? combinedFilter.preferredCourses.map(Number)
            : undefined,
          preselectedCourses: combinedFilter.preselectedCourses?.length
            ? combinedFilter.preselectedCourses.map(Number)
            : undefined,
          technicalMentoring: combinedFilter.technicalMentoring?.length ? combinedFilter.technicalMentoring : undefined,
        }),
        coursesService.getCourses(),
      ]);
      const { data: disciplines } = await disciplinesApi.getDisciplines();
      return { courses, disciplines, mentorRegistryData };
    },
    {
      refreshDeps: [activeTab, combinedFilter, currentPage],
      onError: () => {
        message.error('An unexpected error occurred. Please try later.');
      },
      onSuccess: ({ courses, disciplines, mentorRegistryData }) => {
        setData(mentorRegistryData.mentors);
        setTotal(total => ({ ...total, [activeTab]: mentorRegistryData.total }));
        setMaxStudents(mentorRegistryData.mentors.reduce((sum, it) => sum + it.maxStudentsLimit, 0));
        setCourses(courses);
        setDisciplines(disciplines);
      },
    },
  );

  const cancelMentorRequest = useRequest(
    async (githubId: string) => {
      setModalData(null);
      await mentorRegistryService.cancelMentorRegistry(githubId);
      setIsModalOpen(false);
    },
    {
      manual: true,
      onSuccess: () => loadDataRequest.runAsync(),
      onError: () => {
        message.error('An unexpected error occurred. Please try later.');
      },
    },
  );

  const sendMentorRegistryCommentRequest = useRequest(
    async (comment: string) => {
      if (!modalData?.record?.githubId) {
        return;
      }
      try {
        await mentorRegistryService.sendCommentMentorRegistry(modalData?.record?.githubId, comment);
      } catch {
        message.error('An error occurred. Please try again later.');
      } finally {
        setIsModalOpen(false);
      }
    },
    { manual: true, onSuccess: () => loadDataRequest.runAsync() },
  );

  const loading = loadDataRequest.loading || cancelMentorRequest.loading || sendMentorRegistryCommentRequest.loading;

  const openNotificationWithIcon = useCallback(
    (type: NotificationType) => {
      api[type]({
        message: 'Success',
        description: 'Your invitation was successfully send',
      });
    },
    [api],
  );

  const handleModalSubmit = useCallback(
    async (values: FormData) => {
      const originalSortedData = modalData?.record?.preselectedCourses.map(String).sort();
      const updatedPreselectedCourses = values.preselectedCourses.map(String);
      const updatedSortedData = updatedPreselectedCourses.sort();

      const isSame = JSON.stringify(originalSortedData) === JSON.stringify(updatedSortedData);

      if (isSame) {
        setModalData(null);
        return;
      }

      try {
        setModalLoading(true);
        if (modalData?.record?.githubId) {
          await mentorRegistryService.updateMentor(modalData.record.githubId, {
            preselectedCourses: updatedPreselectedCourses,
          });
        }
        setModalData(null);
        await loadDataRequest.runAsync();
        openNotificationWithIcon('success');
      } catch {
        message.error('An error occurred. Please try again later.');
      } finally {
        setModalLoading(false);
      }
    },
    [modalData, openNotificationWithIcon, loadDataRequest],
  );

  const renderModal = useCallback(() => {
    const data = modalData?.record;
    if (!data) {
      return null;
    }

    const allShownCourses = courses.filter(course => {
      const isCompletedAndPreselected = course.completed && data.preselectedCourses.includes(course.id);
      const isActiveWithPersonalMentoring = !course.completed && course.personalMentoring;
      return isCompletedAndPreselected || isActiveWithPersonalMentoring;
    });

    return (
      <ModalForm
        data={data}
        title="Record"
        submit={handleModalSubmit}
        cancel={() => setModalData(null)}
        loading={modalLoading}
      >
        <Form.Item name="preselectedCourses" label="Pre-Selected Courses">
          <Select mode="multiple" optionFilterProp="children">
            {allShownCourses.map(course => (
              <Select.Option key={course.id} value={course.id}>
                {course.completed ? (
                  <Tooltip title="Completed course">
                    <span style={{ color: 'red' }}>{course.name}</span>
                  </Tooltip>
                ) : (
                  course.name
                )}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>
      </ModalForm>
    );
  }, [modalData, modalLoading, courses, handleModalSubmit]);

  async function resendConfirmation(record: MentorRegistryDto) {
    try {
      setModalLoading(true);
      setModalData(null);
      await mentorRegistryService.updateMentor(record!.githubId, {
        preselectedCourses: record.preselectedCourses.map(String),
      });
      loadDataRequest.runAsync();
    } catch {
      message.error('An error occurred. Please try again later.');
    } finally {
      setModalLoading(false);
      setModalData(null);
    }
  }

  const tabs = useMemo(() => {
    const tabs = [
      { key: MentorRegistryTabsMode.New, label: 'New applications', count: Number(total[MentorRegistryTabsMode.New]) },
      { key: MentorRegistryTabsMode.All, label: 'All Mentors', count: Number(total[MentorRegistryTabsMode.All]) },
    ];
    return tabs.map(el => tabRenderer(el, activeTab));
  }, [activeTab, total]);

  const handleTabChange = useCallback((key: string) => {
    setActiveTab(key as MentorRegistryTabsMode);
    setCurrentPage(1);
  }, []);

  const handleModalDataChange = (mode: ModalDataMode, record: MentorRegistryDto) => {
    setIsModalOpen(true);
    setModalData(mode === ModalDataMode.BatchInvite ? { mode } : { mode, record });
  };

  const onCancelModal = () => {
    setModalData(null);
    setIsModalOpen(false);
  };

  return (
    <AdminPageLayout title="Mentor Registry" loading={loading} courses={courses} styles={{ margin: 0, padding: 0 }}>
      <Row justify="space-between" style={{ padding: '0 24px', minHeight: 64 }} align="bottom" className={styles.tabs}>
        <Tabs
          className="custom-mentor-registry-tabs"
          tabBarStyle={{ margin: '0' }}
          activeKey={activeTab}
          items={tabs}
          onChange={handleTabChange}
        />
        <Space style={{ alignSelf: 'center' }}>
          <Button icon={<FileExcelOutlined />} onClick={() => (window.location.href = `/api/v2/registry/mentors/csv`)}>
            Export CSV
          </Button>
          {session.isAdmin && (
            <Button type="primary" onClick={() => setModalData({ mode: ModalDataMode.BatchInvite })}>
              Invite mentors
            </Button>
          )}
        </Space>
      </Row>
      <Col style={{ padding: 24 }}>
        <Alert
          title={
            <>
              The number of mentors below can mentor: <Typography.Text strong>{maxStudents} students</Typography.Text>
            </>
          }
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />
        <MentorRegistryTableContainer
          mentors={data}
          courses={courses}
          activeTab={activeTab}
          disciplines={disciplines}
          handleModalDataChange={handleModalDataChange}
          tagFilters={tagFilters}
          setTagFilters={setTagFilters}
          combinedFilter={combinedFilter}
          setCombinedFilter={setCombinedFilter}
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
          total={total}
        >
          {mentorRegistryProps => <MentorRegistryTable {...mentorRegistryProps} />}
        </MentorRegistryTableContainer>
      </Col>
      {isModalOpen && modalData?.mode === ModalDataMode.Invite && renderModal()}
      {isModalOpen && modalData?.mode === ModalDataMode.Resend && (
        <MentorRegistryResendModal
          modalData={modalData}
          modalLoading={modalLoading}
          resendConfirmation={resendConfirmation}
          onCancel={onCancelModal}
        />
      )}
      {isModalOpen && modalData?.mode === ModalDataMode.Delete && (
        <MentorRegistryDeleteModal
          modalData={modalData}
          modalLoading={modalLoading}
          onCancel={onCancelModal}
          cancelMentor={cancelMentorRequest.runAsync}
        />
      )}
      {isModalOpen && modalData?.mode === ModalDataMode.Comment && (
        <CommentModal
          title="Comment"
          open={isModalOpen}
          onCancel={onCancelModal}
          initialValue={modalData?.record?.comment ?? undefined}
          availableEmptyComment={true}
          onOk={(comment: string) => {
            sendMentorRegistryCommentRequest.runAsync(comment);
          }}
        />
      )}
      {modalData?.mode === ModalDataMode.BatchInvite && <InviteMentorsModal onCancel={onCancelModal} />}
      {contextHolder}
    </AdminPageLayout>
  );
}

export default function AdminMentorRegistryRoute() {
  return (
    <SessionProvider allowedRoles={[CourseRole.Manager, CourseRole.Supervisor]} anyCoursePowerUser>
      <Page />
    </SessionProvider>
  );
}
