import { Button, Col, Modal, Row, Select, Spin } from 'antd';
import { useRequest } from 'ahooks';
import { useMemo, useState } from 'react';
import { CheckService } from '@client/services/check';
import { CourseTaskDetailedDto } from '@client/api';
import { BadReviewTable } from './BadReviewTable';

interface IBadReviewControllersProps {
  courseTasks: CourseTaskDetailedDto[];
  courseId: number;
}

export interface IBadReview {
  checkerScore: number;
  comment?: string | null;
  taskName: string;
  checkerGithubId: string;
  studentGithubId: string;
  studentAvgScore?: number;
}

export type checkType = 'Bad comment' | 'Did not check' | 'No type';

export function BadReviewControllers({ courseTasks, courseId }: IBadReviewControllersProps) {
  const { Option } = Select;
  const [taskId, setTaskId] = useState<number>();
  const [checkType, setCheckType] = useState<checkType>('No type');
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const checkService = useMemo(() => new CheckService(), []);

  const { data, loading: isLoading } = useRequest(
    async () => {
      if (!taskId) {
        return [];
      }
      return checkService.getData(taskId, checkType, courseId);
    },
    { ready: !!taskId, refreshDeps: [taskId, checkType, courseId] },
  );
  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const buttonHandler = (type: checkType) => {
    setCheckType(type);
    showModal();
  };

  return (
    <>
      <Row gutter={16} justify="start" style={{ marginBottom: '10px' }}>
        <Col>
          <Select
            placeholder="Select task"
            style={{ width: 200 }}
            onChange={(value: number) => {
              setTaskId(value);
              setCheckType('No type');
            }}
            showSearch
            optionFilterProp="label"
          >
            {courseTasks.map(task => (
              <Option key={task.id} value={task.id} label={task.name}>
                {task.name}
              </Option>
            ))}
          </Select>
        </Col>
        <Col>
          <Button type="primary" href={`/api/v2/courses/${courseId}/cross-checks/${taskId}/csv`} disabled={!taskId}>
            Download solutions urls
          </Button>
        </Col>
        <Col>
          <Button type="primary" danger onClick={() => buttonHandler('Bad comment')} disabled={!taskId}>
            Bad comment
          </Button>
        </Col>
        <Col>
          <Button type="primary" danger onClick={() => buttonHandler('Did not check')} disabled={!taskId}>
            Didn&apos;t check
          </Button>
        </Col>
      </Row>
      <Modal
        title={`Bad checkers in ${checkType}`}
        open={isModalVisible}
        width={1250}
        style={{ top: 20 }}
        onCancel={handleCancel}
        footer={[
          <Button key="cancel" type="primary" onClick={handleCancel}>
            Cancel
          </Button>,
        ]}
      >
        {isLoading || !data ? <Spin /> : <BadReviewTable data={data} type={checkType!} />}
      </Modal>
    </>
  );
}
