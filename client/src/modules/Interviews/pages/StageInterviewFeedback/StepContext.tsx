import { CoursesInterviewsApi, InterviewFeedbackDto, ProfileCourseDto } from '@client/api';
import { FeedbackStep, Feedback } from '@client/data/interviews/technical-screening';
import { createContext, PropsWithChildren, useCallback, useMemo, useState } from 'react';
import { useRequest } from 'ahooks';
import { message } from 'antd';
import { useRouter } from 'next/router';
import {
  getDefaultStep,
  getFeedbackFromTemplate,
  getUpdatedFeedback,
  isInterviewCanceled,
} from './feedbackTemplateHandler';
import { InterviewFeedbackValues } from '@common/models';

type ContextProps = {
  course: ProfileCourseDto;
  interviewId: number;
  interviewFeedback: InterviewFeedbackDto;
  type: string;
  interviewMaxScore: number;
};

type StepApi = {
  activeStepIndex: number;
  steps: FeedbackStep[];
  next: (values: InterviewFeedbackValues) => void;
  prev: () => void;
  onValuesChange(_: Partial<InterviewFeedbackValues>, values: InterviewFeedbackValues): void;
  loading: boolean;
  isFinalStep: boolean;
};

export const StepContext = createContext<StepApi>({} as StepApi);

export function StepContextProvider(props: PropsWithChildren<ContextProps>) {
  const { interviewFeedback, children, course, interviewId, type, interviewMaxScore } = props;
  const router = useRouter();

  const [feedback, setFeedback] = useState<Feedback>(() =>
    getFeedbackFromTemplate(interviewFeedback, interviewMaxScore),
  );
  const [activeStepIndex, setActiveIndex] = useState(() => getDefaultStep(feedback));
  const activeStep = feedback.steps[activeStepIndex];

  const [isFinished, setIsFinished] = useState(() =>
    activeStep ? isInterviewCanceled(activeStep.id, activeStep.values) : false,
  );
  const isFinalStep = activeStepIndex === feedback.steps.length - 1 || isFinished;

  const saveFeedbackRequest = useRequest(
    async (values: InterviewFeedbackValues) => {
      const { feedbackValues, steps, isCompleted, score, decision, isGoodCandidate } = getUpdatedFeedback({
        feedback,
        newValues: values,
        activeStepIndex,
        interviewMaxScore,
      });
      await new CoursesInterviewsApi().createInterviewFeedback(course.id, interviewId, type, {
        isCompleted,
        score,
        decision,
        isGoodCandidate,
        json: feedbackValues,
        version: feedback.version,
      });

      setFeedback({
        isCompleted,
        steps,
        version: feedback.version,
      });
    },
    {
      manual: true,
      onError: error => {
        message.error('An unexpected error occurred. Please try later.');
        throw error;
      },
    },
  );

  const onValuesChange = useCallback(
    (_: Partial<InterviewFeedbackValues>, values: InterviewFeedbackValues) => {
      if (activeStep) {
        setIsFinished(isInterviewCanceled(activeStep.id, values));
      }
    },
    [activeStep],
  );

  const next = useCallback(
    async (values: InterviewFeedbackValues) => {
      try {
        await saveFeedbackRequest.runAsync(values);
      } catch {
        return;
      }
      if (isFinalStep) {
        router.push(`/course/mentor/interviews?course=${course.alias}`);
        return;
      }

      setActiveIndex(index => {
        if (index === feedback.steps.length - 1) {
          return index;
        }

        return index + 1;
      });
    },
    [feedback.steps, isFinalStep, router, saveFeedbackRequest, course.alias],
  );

  const prev = useCallback(() => {
    setActiveIndex(index => {
      if (index === 0) {
        return index;
      }

      return index - 1;
    });
  }, []);

  const api = useMemo(
    () => ({
      activeStepIndex,
      steps: feedback.steps,
      next,
      prev,
      onValuesChange,
      loading: saveFeedbackRequest.loading,
      isFinalStep,
    }),
    [activeStepIndex, feedback.steps, isFinalStep, onValuesChange, saveFeedbackRequest.loading, prev, next],
  );

  return <StepContext.Provider value={api}>{children}</StepContext.Provider>;
}
