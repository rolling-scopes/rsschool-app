import { StageInterviewFeedbackJson } from '@common/models';

export { StageInterviewFeedbackJson };

export function getInterviewRatings({ skills, programmingTask, resume }: StageInterviewFeedbackJson) {
  const commonSkills = Object.values(skills?.common ?? {}).filter(Boolean) as number[];
  const dataStructuresSkills = Object.values(skills?.dataStructures ?? {}).filter(Boolean) as number[];

  const htmlCss = skills?.htmlCss.level;
  const common = commonSkills.reduce((acc, cur) => acc + cur, 0) / commonSkills.length;
  const dataStructures = dataStructuresSkills.reduce((acc, cur) => acc + cur, 0) / dataStructuresSkills.length;

  if (resume?.score !== undefined) {
    const rating = resume.score;
    return { rating, htmlCss, common, dataStructures };
  }

  const ratingsCount = 4;
  const ratings = [htmlCss, common, dataStructures, programmingTask.codeWritingLevel].filter(Boolean) as number[];
  const rating = (ratings.length === ratingsCount ? ratings.reduce((sum, num) => sum + num) / ratingsCount : 0) * 10;

  return { rating, htmlCss, common, dataStructures };
}

type InterviewRating = {
  isCompleted: boolean;
  score: number | null;
  stageInterviewFeedbacks: { updatedDate: string | number; json: string }[];
};

export const exportStageInterviewRating = (stageInterviews: InterviewRating[]) => {
  const [lastInterview] = stageInterviews
    .flatMap(interview => {
      if (!interview.isCompleted) {
        return [];
      }
      const { stageInterviewFeedbacks, score } = interview;
      return stageInterviewFeedbacks.map(feedback => ({
        date: feedback.updatedDate,
        // interviews in new template should have score precalculated
        rating: score ?? getInterviewRatings(JSON.parse(feedback.json) as StageInterviewFeedbackJson).rating,
      }));
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return lastInterview && lastInterview.rating !== undefined ? lastInterview.rating : null;
};
