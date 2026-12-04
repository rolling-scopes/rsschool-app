import type { JsonObject } from 'type-fest';
import { Button, Divider, Form, Input, InputNumber, Radio, Rate, Space, Typography } from 'antd';
import { AxiosError } from 'axios';
import { GithubAvatar } from '@client/shared/components/GithubAvatar';
import { PageLayoutSimple } from '@client/shared/components/PageLayout';
import { useRequest } from 'ahooks';
import { useMessage } from '@client/hooks';
import get from 'lodash/get';
import keys from 'lodash/keys';
import set from 'lodash/set';
import { SessionContext, SessionProvider, useActiveCourseContext } from '@client/modules/Course/contexts';
import { useContext, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { CourseService } from '@client/services/course';
import { CourseRole, StudentBasic } from '@client/services/models';

type FormValues = Omit<typeof defaultInitialValues, 'githubId'> & { githubId: string | null };

type SerializedFormValues = {
  skills: {
    common: {
      binaryNumber: number;
      oop: number;
      bigONotation: number;
      sortingAndSearchAlgorithms: number;
    };
    dataStructures: {
      array: number;
      list: number;
      stack: number;
      queue: number;
      tree: number;
      hashTable: number;
      heap: number;
    };
    htmlCss: {
      level: number;
    };
  };
  programmingTask: {
    task: string;
    codeWritingLevel: number;
    resolved: number;
    comment: string;
  };
  english: {
    levelStudentOpinion: number;
    levelMentorOpinion: number;
    whereAndWhenLearned: string;
    comment: string;
  };
  resume: {
    verdict: string;
    comment: string;
    score: number;
  };
};

type HandleChangeValue = (skillName: string) => (value: number | { target: { value?: unknown } }) => void;

const SKILLS_LEVELS = [
  `Doesn't know`,
  `Poor knowledge (almost doesn't know)`,
  'Knows something (with tips)',
  'Good knowledge (makes not critical mistakes)',
  'Great knowledge',
];

const CODING_LEVELS = [
  `Isn't able to coding`,
  `Poor coding ability (almost isn't able to)`,
  'Can code with tips',
  'Good coding ability (makes not critical mistakes)',
  'Great coding ability',
];

const ENGLISH_LEVELS = ['A0', 'A1', 'A1+', 'A2', 'A2+', 'B1', 'B1+', 'B2', 'B2+', 'C1', 'C1+', 'C2'];

const defaultInitialValues = {
  githubId: null,
  'skills-htmlCss-level': 0,
  'skills-dataStructures-array': 0,
  'skills-dataStructures-list': 0,
  'skills-dataStructures-stack': 0,
  'skills-dataStructures-queue': 0,
  'skills-dataStructures-tree': 0,
  'skills-dataStructures-hashTable': 0,
  'skills-dataStructures-heap': 0,
  'skills-common-binaryNumber': 0,
  'skills-common-oop': 0,
  'skills-common-bigONotation': 0,
  'skills-common-sortingAndSearchAlgorithms': 0,
  'skills-comment': '',
  'programmingTask-task': '',
  'programmingTask-codeWritingLevel': 0,
  'programmingTask-resolved': null,
  'programmingTask-comment': '',
  'english-levelStudentOpinion': 0,
  'english-levelMentorOpinion': 0,
  'english-whereAndWhenLearned': '',
  'english-comment': '',
  'resume-verdict': null,
  'resume-comment': '',
  'resume-score': 0,
};

const SKILLS = [
  {
    name: 'htmlCss',
    label: 'HTML/CSS',
    comment: `Position and display attributes' values, tags, weight of selectors, pseudo-classes and elements, box model, relative and absolute values, em vs rem, semantic, semantic tags, etc.`,
    skills: [
      {
        name: 'level',
        label: 'Average level',
      },
    ],
  },
  {
    name: 'dataStructures',
    label: 'Data structures',
    comment: `Representation in computer memory. Operations' complexity. Difference between list and array, or between stack and queue.`,
    skills: [
      {
        name: 'array',
        label: 'Array',
      },
      {
        name: 'list',
        label: 'List',
      },
      {
        name: 'stack',
        label: 'Stack',
      },
      {
        name: 'queue',
        label: 'Queue',
      },
      {
        name: 'tree',
        label: 'Tree',
      },
      {
        name: 'hashTable',
        label: 'Hash table',
      },
      {
        name: 'heap',
        label: 'Heap',
      },
    ],
  },
  {
    name: 'common',
    label: 'Common of CS / Programming',
    comment: null,
    skills: [
      {
        name: 'oop',
        label: 'OOP (Encapsulation, Polymorphism, and Inheritance)',
      },
      {
        name: 'binaryNumber',
        label: 'Binary number',
      },
      {
        name: 'bigONotation',
        label: 'Big O notation',
      },
      {
        name: 'sortingAndSearchAlgorithms',
        label: 'Sorting and search algorithms (Binary search, Bubble sort, Quick sort, etc.)',
      },
    ],
  },
];

const renderSkills = (handleSkillChange: HandleChangeValue) => (
  <>
    <Typography.Title level={3}>Skills</Typography.Title>
    {SKILLS.map(category => (
      <div key={`skills.${category.name}`}>
        <Typography.Title level={4} key={category.name}>
          {category.label}
        </Typography.Title>
        {category.comment && <Typography.Paragraph>{category.comment}</Typography.Paragraph>}
        {category.skills.map((skill: { name: string; label: string }) => (
          <Form.Item name={`skills-${category.name}-${skill.name}`} label={skill.label} key={skill.name}>
            <Rate onChange={handleSkillChange(`skills-${category.name}-${skill.name}`)} tooltips={SKILLS_LEVELS} />
          </Form.Item>
        ))}
      </div>
    ))}
    <Form.Item label="Comment" name="skills-comment" style={{ marginBottom: 40 }}>
      <Input.TextArea
        onChange={handleSkillChange('skills-comment')}
        placeholder="Comments about student's skills"
        autoSize={{ minRows: 3, maxRows: 5 }}
      />
    </Form.Item>
  </>
);

const renderProgrammingTask = (handleSkillChange: HandleChangeValue) => (
  <>
    <Typography.Title level={3}>Code writing level</Typography.Title>
    <Form.Item label="What tasks did the student have to solve?" name="programmingTask-task">
      <Input.TextArea
        onChange={handleSkillChange('programmingTask-task')}
        placeholder="aaabbcc = 3a2b2c"
        autoSize={{ minRows: 3, maxRows: 5 }}
      />
    </Form.Item>
    <Form.Item label="Has the student solved the task(s)?" name="programmingTask-resolved">
      <Radio.Group onChange={handleSkillChange('programmingTask-resolved')}>
        <Space orientation="vertical">
          <Radio value={1}>Yes, he/she has</Radio>
          <Radio value={2}>Yes, he/she has, but with tips</Radio>
          <Radio value={3}>No, he/she hasn&apos;t</Radio>
        </Space>
      </Radio.Group>
    </Form.Item>
    <Form.Item label="Code writing confidence" name="programmingTask-codeWritingLevel">
      <Rate onChange={handleSkillChange('programmingTask-codeWritingLevel')} tooltips={CODING_LEVELS} />
    </Form.Item>
    <Form.Item label="Comment" name="programmingTask-comment" style={{ marginBottom: 40 }}>
      <Input.TextArea
        onChange={handleSkillChange('programmingTask-comment')}
        placeholder="Comments about student's code writing level"
        autoSize={{ minRows: 3, maxRows: 5 }}
      />
    </Form.Item>
  </>
);

const renderEnglishLevel = (handleSkillChange: HandleChangeValue) => (
  <>
    <Typography.Title level={3}>English level</Typography.Title>
    <Form.Item label="English level by student's opinion" name="english-levelStudentOpinion">
      <Rate onChange={handleSkillChange('english-levelStudentOpinion')} tooltips={ENGLISH_LEVELS} count={12} />
    </Form.Item>
    <Form.Item label="Where and when learned English?" name="english-whereAndWhenLearned">
      <Input
        placeholder="Example: Self-education / International House 2019"
        onChange={handleSkillChange('english-whereAndWhenLearned')}
      />
    </Form.Item>
    <Typography.Paragraph>
      Ask the student to tell about himself, hobby, favorite book or film, etc. (2-3 minutes). Use{' '}
      <a
        target="_blank"
        href="https://www.bellenglish.com/sites/default/files/public/uploads/General/LanguageLevels.png"
        rel="noreferrer"
      >
        this chart
      </a>{' '}
      in order to define the estimated English level
    </Typography.Paragraph>
    <Form.Item label="English level by mentor's opinion" name="english-levelMentorOpinion">
      <Rate onChange={handleSkillChange('english-levelMentorOpinion')} tooltips={ENGLISH_LEVELS} count={12} />
    </Form.Item>
    <Form.Item label="Comment" name="english-comment" style={{ marginBottom: 40 }}>
      <Input.TextArea
        onChange={handleSkillChange('english-comment')}
        placeholder="Comments / impressions about student's english level"
        autoSize={{ minRows: 3, maxRows: 5 }}
      />
    </Form.Item>
  </>
);

const renderResume = (handleSkillChange: HandleChangeValue) => (
  <>
    <Typography.Title level={3}>Resume</Typography.Title>
    <Form.Item label="Do you want take the student in your group and be his/her mentor?" name="resume-verdict" required>
      <Radio.Group onChange={handleSkillChange('resume-verdict')}>
        <Space orientation="vertical">
          <Radio value={'yes'}>Yes, I do.</Radio>
          <Radio value={'no'}>No, I do not.</Radio>
          <Radio value={'noButGoodCandidate'}>No, I do not, but he/she is a good candidate.</Radio>
          <Radio value={'didNotDecideYet'}>I didn&apos;t decide yet. I&apos;ll submit the feedback later.</Radio>
        </Space>
      </Radio.Group>
    </Form.Item>
    <Form.Item name="resume-score" label="Score (Max 50 points)">
      <InputNumber min={0} max={50} />
    </Form.Item>
    <Form.Item
      label="Comment"
      name="resume-comment"
      rules={[{ required: true, message: 'Please choose your verdict' }]}
      style={{ marginBottom: '20px' }}
    >
      <Input.TextArea
        onChange={handleSkillChange('resume-comment')}
        placeholder="Resume"
        autoSize={{ minRows: 3, maxRows: 5 }}
      />
    </Form.Item>
  </>
);

function calculateResult(result: SerializedFormValues) {
  const { skills, programmingTask } = result;
  const commonSkills = Object.values(skills.common).filter(Boolean) as number[];
  const dataStructuresSkills = Object.values(skills.dataStructures).filter(Boolean) as number[];
  const htmlCss = skills.htmlCss.level;

  const common = commonSkills.length ? commonSkills.reduce((acc, cur) => acc + cur, 0) / commonSkills.length : 0;
  const dataStructures = dataStructuresSkills.length
    ? dataStructuresSkills.reduce((acc, cur) => acc + cur, 0) / dataStructuresSkills.length
    : 0;

  const ratingsCount = 4;
  const ratings = [htmlCss, common, dataStructures, programmingTask.codeWritingLevel].filter(Boolean) as number[];

  const rating = ratings.reduce((sum, num) => sum + num, 0) / ratingsCount;
  return Math.floor(rating * 10);
}

function Page() {
  const { message } = useMessage();
  const { course } = useActiveCourseContext();
  const session = useContext(SessionContext);
  const router = useRouter();
  const courseId = course.id;
  const githubId = typeof router.query.githubId === 'string' ? router.query.githubId : null;
  const defaultResume = useMemo(
    () => ({
      ...defaultInitialValues,
      githubId,
    }),
    [githubId],
  );

  const [form] = Form.useForm();
  const courseService = useMemo(() => new CourseService(courseId), [courseId]);
  const interviewsRequest = useRequest(async () => courseService.getInterviewerStageInterviews(session.githubId), {
    onError: () => {
      message.error('An unexpected error occurred. Please try later.');
    },
  });
  const interviews = (interviewsRequest.data ?? []) as { id: number; completed: boolean; student: StudentBasic }[];

  const [resume, setResume] = useState(defaultResume);

  const feedbackRequest = useRequest(
    async () => {
      const interview = interviews.find(i => i.student.githubId === githubId);
      if (interview == null) {
        return null;
      }
      const feedback = await courseService.getStageInterviewFeedback(interview.id);
      return deserializeFromJson(feedback);
    },
    {
      ready: Boolean(githubId && interviews.length),
      refreshDeps: [defaultResume, githubId, interviews],
      onSuccess: feedback => {
        const nextResume = feedback == null ? defaultResume : { ...defaultResume, ...feedback };
        setResume(nextResume);
        form.setFieldsValue(nextResume);
      },
      onError: () => {
        message.error('An unexpected error occurred. Please try later.');
      },
    },
  );

  const handleSubmitRequest = useRequest(
    async (values: FormValues) => {
      if (!githubId || !values['resume-verdict'] || loading) {
        return;
      }
      const interview = interviews.find(i => i.student.githubId === githubId);
      if (interview == null) {
        return;
      }

      try {
        const json = serializeToJson(values);
        await courseService.postStageInterviewFeedback(interview?.id, {
          json,
          githubId: githubId ?? '',
          isCompleted: values['resume-verdict'] !== 'didNotDecideYet',
          isGoodCandidate: values['resume-verdict'] === 'noButGoodCandidate',
          decision: values['resume-verdict'],
        });
        message.success('You interview feedback has been submitted. Thank you.');
        form.resetFields();
      } catch (error_) {
        const error = error_ as AxiosError<{ data?: { message?: string } }>;
        const errorMessage = error?.response?.data?.data?.message ?? 'An error occurred. Please try later.';
        message.error(errorMessage);
      }
    },
    { manual: true },
  );

  const loading = interviewsRequest.loading || feedbackRequest.loading || handleSubmitRequest.loading;

  const handleTotalScoreChange = (skillName: string) => (value: number | { target: { value?: unknown } }) => {
    let newResult;
    if (typeof value !== 'number') {
      if (typeof value.target.value !== 'string' && typeof value.target.value !== 'number') {
        return;
      }
      newResult = { ...resume, [skillName]: value.target.value };
    } else {
      const result = calculateResult(serializeToJson({ ...resume, [skillName]: value }));
      newResult = { ...resume, [skillName]: value, 'resume-score': result };
    }
    setResume(newResult);
    form.setFieldsValue({ ...newResult, githubId });
  };

  return (
    <PageLayoutSimple loading={loading} title="Technical Screening Feedback" showCourseName>
      <Form
        form={form}
        initialValues={resume}
        layout="vertical"
        onFinish={handleSubmitRequest.runAsync}
        onFinishFailed={({ errorFields: [errorField] }) => form.scrollToField(errorField?.name)}
      >
        <Space align="baseline">
          <Typography.Title level={4}>Student: </Typography.Title>{' '}
          <GithubAvatar githubId={githubId ?? undefined} size={24} />
          <Typography.Link target="_blank" href={`/profile?githubId=${githubId}`}>
            <Typography.Title level={4}>
              <Typography.Link>{githubId}</Typography.Link>
            </Typography.Title>
          </Typography.Link>
        </Space>
        {renderSkills(handleTotalScoreChange)}
        <Divider dashed />
        {renderProgrammingTask(handleTotalScoreChange)}
        <Divider dashed style={{ height: 2 }} />
        {renderEnglishLevel(handleTotalScoreChange)}
        <Divider dashed />
        {renderResume(handleTotalScoreChange)}
        <Button type="primary" htmlType="submit">
          Submit
        </Button>
      </Form>
    </PageLayoutSimple>
  );
}

function serializeToJson(values: FormValues): SerializedFormValues {
  return keys(values)
    .filter(v => v !== 'githubId')
    .reduce((acc, key) => {
      return set(acc, key.split('-').join('.'), values[key as keyof FormValues]);
    }, {} as SerializedFormValues);
}

function deserializeFromJson(json: JsonObject): FormValues {
  return keys(defaultInitialValues)
    .filter(key => key !== 'githubId')
    .reduce((acc, key) => {
      set(acc, [key], get(json, key.split('-')));
      return acc;
    }, {} as FormValues);
}

export default function TechnicalScreeningRoute() {
  return (
    <SessionProvider allowedRoles={[CourseRole.Mentor, CourseRole.Manager]}>
      <Page />
    </SessionProvider>
  );
}
