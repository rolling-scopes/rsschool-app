import { CoreJsInterviewFeedback, StudentStats } from '@common/models';

export const getStudentCoreJSInterviews = (stats?: StudentStats[]) => {
  if (!stats || stats.length === 0) {
    return;
  }
  return stats.flatMap(student => {
    if (!student.tasks.some(({ interviewFormAnswers }) => interviewFormAnswers)) {
      return [];
    }
    const { tasks, courseFullName, courseName, locationName } = student;
    return [
      {
        courseFullName,
        courseName,
        locationName,
        interviews: tasks
          .filter(({ interviewFormAnswers }) => interviewFormAnswers)
          .map(({ interviewFormAnswers, score, comment, interviewer, name, interviewDate }) => ({
            score,
            comment,
            interviewer,
            answers: interviewFormAnswers,
            name,
            interviewDate,
          })),
      },
    ];
  }) as CoreJsInterviewFeedback[];
};

export const checkIsProfileOwner = (githubId: string, requestedGithubId: string): boolean => {
  return githubId === requestedGithubId;
};
