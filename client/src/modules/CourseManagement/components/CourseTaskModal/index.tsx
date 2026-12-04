import { Checkbox, Col, DatePicker, Divider, Form, Input, InputNumber, message, Row, Select, Typography } from 'antd';
import { CheckerEnum, CourseTaskDto, CourseTaskDtoTypeEnum, CreateCourseTaskDto, TaskDto, TasksApi } from '@client/api';
import { ModalForm } from '@client/shared/components/Forms';
import { tagsRenderer } from '@client/shared/components/Table';
import { UserSearch } from '@client/shared/components/UserSearch';
import { TASK_TYPES } from '@client/data/taskTypes';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import utc from 'dayjs/plugin/utc';
import times from 'lodash/times';
import { useCallback, useState } from 'react';
import { useAsync } from 'react-use';
import { CourseTaskDetails } from '@client/services/course';
import { UserService } from '@client/services/user';

dayjs.extend(duration);
dayjs.extend(utc);

const { Option } = Select;

type Props = {
  onCancel: () => void;
  onSubmit: (record: CreateCourseTaskDto) => void;
  data: Partial<CourseTaskDto> | null;
};

const userService = new UserService();
const taskApi = new TasksApi();

function isInvalidCrossCheckDuration(startDate: string, endDate: string) {
  const MIN_CROSSCHECK_DAYS_COUNT = 3;
  const MIN_CROSSCHECK_DURATION = MIN_CROSSCHECK_DAYS_COUNT * 24;
  return dayjs.duration(dayjs(endDate).diff(dayjs(startDate))).asHours() < MIN_CROSSCHECK_DURATION;
}

async function loadUsers(searchText: string) {
  return userService.searchUser(searchText);
}

export function CourseTaskModal(props: Props) {
  const { data } = props;
  const [edited, setEdited] = useState<{
    data: typeof data;
    checker?: CourseTaskValues['checker'];
    type?: CourseTaskValues['type'];
  } | null>(null);
  const changes = edited?.data === data ? edited : data;
  const [form] = Form.useForm();
  const [isInvalidCrossCheckEndDate, setIsInvalidCrossCheckEndDate] = useState<boolean>(false);

  const { loading, value: tasksResponse } = useAsync(() => taskApi.getTasks(), []);
  const tasks = tasksResponse?.data;

  const handleModalSubmit = async (values: CourseTaskValues) => {
    const record = createRecord(values);
    if (
      record.checker === 'crossCheck' &&
      isInvalidCrossCheckDuration(record.studentEndDate, record.crossCheckEndDate ?? '')
    ) {
      message.error('The minimum duration of a cross-check is 3 days.');
      setIsInvalidCrossCheckEndDate(true);
      return;
    }
    props.onSubmit(record);
  };

  const handleModalCancel = () => {
    setEdited(null);
    props.onCancel();
  };

  const findTaskById = useCallback((id: number) => tasks?.find(t => t.id === id), [tasks]);

  const filterOption = useCallback(
    (input: string, option?: { value: number }): boolean => {
      if (!input || !option) {
        return false;
      }
      const task = findTaskById(option.value);
      return task?.name.toLowerCase().includes(input.toLowerCase()) ?? false;
    },
    [findTaskById],
  );

  const onTaskChange = (taskId: number) => {
    const task = findTaskById(taskId);

    form.setFieldsValue({ type: task?.type });
  };

  if (!data) {
    return null;
  }

  return (
    <ModalForm
      loading={loading}
      getInitialValues={getInitialValues}
      data={data}
      form={form}
      onChange={values => setEdited({ data, checker: values.checker, type: values.type })}
      title="Course Task"
      submit={handleModalSubmit}
      cancel={handleModalCancel}
    >
      <Form.Item name="taskId" label="Task" rules={[{ required: true, message: 'Please select a task' }]}>
        <Select filterOption={filterOption} showSearch placeholder="Please select a task" onChange={onTaskChange}>
          {tasks?.map((task: TaskDto) => (
            <Option key={task.id} value={task.id}>
              {task.name} {tagsRenderer(task.tags)}
            </Option>
          ))}
        </Select>
      </Form.Item>
      <Row gutter={24}>
        <Col span={12}>
          <Form.Item name="type" label="Task Type">
            <Select placeholder="Please select type">
              {TASK_TYPES.map(({ id, name }) => (
                <Option key={id} value={id}>
                  {name}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="checker" required label="Checker">
            <Select placeholder="Please select who checks">
              <Option value={CheckerEnum.AutoTest}>Auto-Test</Option>
              <Option value={CheckerEnum.Mentor}>Mentor</Option>
              <Option value={CheckerEnum.Assigned}>Cross-Mentor</Option>
              <Option value={CheckerEnum.TaskOwner}>Task Owner</Option>
              <Option value={CheckerEnum.CrossCheck}>Cross-Check</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name={['taskOwner', 'id']} label="Task Owner">
        <UserSearch
          placeholder="Please select a task owner"
          defaultValues={data?.taskOwner ? [data.taskOwner] : []}
          searchFn={loadUsers}
        />
      </Form.Item>
      <Row gutter={24}>
        <Col span={18}>
          <Form.Item
            name="range"
            label="Start Date - End Date"
            rules={[{ required: true, type: 'array', message: 'Please enter start and end date' }]}
          >
            <DatePicker.RangePicker
              showTime={{
                format: 'HH:mm',
              }}
              format={value => value.utc().format('YYYY-MM-DD HH:mm')}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item name="timeZone" label="TimeZone">
            <Select>
              <Option value="UTC">UTC</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>

      {changes?.type === CourseTaskDtoTypeEnum.StageInterview || changes?.type === CourseTaskDtoTypeEnum.Interview ? (
        <Row gutter={24}>
          <Col>
            <Form.Item
              name="registrationStartDate"
              label="Registration Start Date"
              rules={[{ required: false, message: 'Please enter start date and time' }]}
            >
              <DatePicker
                format="YYYY-MM-DD HH:mm"
                showTime={{ format: 'HH:mm' }}
                placeholder="Select registration start date"
              />
            </Form.Item>
          </Col>
        </Row>
      ) : null}

      <Row gutter={24}>
        <Col span={12}>
          <Form.Item name="maxScore" label="Score" rules={[{ required: true, message: 'Please enter max score' }]}>
            <InputNumber step={1} min={0} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="scoreWeight"
            label="Score Weight"
            rules={[{ required: true, message: 'Please enter score weight' }]}
          >
            <InputNumber step={0.1} />
          </Form.Item>
        </Col>
      </Row>
      {changes?.checker === 'crossCheck' ? (
        <>
          <Divider style={{ marginTop: 0, marginBottom: 8 }} />
          <Typography.Title level={4}>Cross-Check</Typography.Title>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="crossCheckEndDate"
                label="Cross-Check End Date"
                validateStatus={isInvalidCrossCheckEndDate ? 'error' : undefined}
                rules={[{ required: true, message: 'Please enter cross-check end date' }]}
                tooltip="Cross-Check End Date must be later than the End Date of the task. The minimum duration of a cross-check is 3 days. The cross-check will be completed at 23:59 UTC on the chosen day."
              >
                <DatePicker />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="pairsCount"
                label="Cross-Check Pairs Count"
                rules={[{ required: true, message: 'Please enter cross-check pairs count' }]}
              >
                <Select placeholder="Cross-Check Pairs Count">
                  {times(10, num => (
                    <Option key={num} value={num + 1}>
                      {num + 1}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="submitText" label="Submit Text">
            <Input.TextArea placeholder="Free form text to display on submit form" />
          </Form.Item>
          <Form.Item name={['validations', 'githubIdInUrl']} valuePropName="checked">
            <Checkbox>Require GitHub Username in URL</Checkbox>
          </Form.Item>
          <Form.Item name={['validations', 'githubPrInUrl']} valuePropName="checked">
            <Checkbox>Require GitHub Pull Request in URL</Checkbox>
          </Form.Item>
        </>
      ) : null}
    </ModalForm>
  );
}

type CourseTaskValues = Omit<CreateCourseTaskDto, 'crossCheckEndDate'> & {
  range: [dayjs.Dayjs, dayjs.Dayjs];
  crossCheckEndDate?: dayjs.Dayjs | null;
  registrationStartDate?: string;
  taskOwner?: { id: number };
};

function createRecord(values: CourseTaskValues): CreateCourseTaskDto {
  const [startDate, endDate] = values.range as [dayjs.Dayjs, dayjs.Dayjs];
  const crossCheckEndDate = values.crossCheckEndDate as dayjs.Dayjs | null;

  const data: CreateCourseTaskDto = {
    studentStartDate: startDate.utc().format(),
    studentEndDate: endDate.utc().format(),
    crossCheckEndDate: crossCheckEndDate ? crossCheckEndDate.utc().hour(23).minute(59).second(59).format() : undefined,
    taskId: values.taskId,
    taskOwnerId: values.taskOwner?.id,
    checker: values.checker,
    scoreWeight: values.scoreWeight,
    maxScore: values.maxScore,
    type: values.type,
    pairsCount: values.pairsCount,
    submitText: values.submitText,
    validations: values.validations,
    studentRegistrationStartDate: values.registrationStartDate,
  };
  return data;
}

function getInitialValues(modalData: Partial<CourseTaskDetails>) {
  const data = {
    ...modalData,
    timeZone: 'UTC',
    taskOwnerId: modalData.taskOwner ? modalData.taskOwner.id : undefined,
    maxScore: modalData.maxScore || 100,
    scoreWeight: modalData.scoreWeight ?? 1,
    crossCheckEndDate: modalData.crossCheckEndDate ? dayjs.utc(modalData.crossCheckEndDate) : null,
    range:
      modalData.studentStartDate && modalData.studentEndDate
        ? [dayjs.utc(modalData.studentStartDate), dayjs.utc(modalData.studentEndDate)]
        : [dayjs().utc().hour(0).minute(0).second(0).utc(), dayjs().utc().hour(23).minute(59).second(59)],
    checker: modalData.checker || CheckerEnum.AutoTest,
    registrationStartDate: modalData.studentRegistrationStartDate
      ? dayjs.utc(modalData.studentRegistrationStartDate)
      : null,
  };
  return data;
}
