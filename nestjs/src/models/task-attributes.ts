import type { CrossCheckCriteriaData } from './taskSolutionResult';

export type SelfEducationAttributes = {
  public: {
    maxAttemptsNumber: number;
    numberOfQuestions: number;
    tresholdPercentage: number;
    strictAttemptsMode?: boolean;
    oneAttemptPerNumberOfHours?: number;
    questions: {
      question: string;
      answers: string[];
      multiple: boolean;
      questionImage?: string;
      answersType?: 'image';
    }[];
  };
  answers: (number | number[])[];
};

export type TaskAttributes = {
  template?: string;
  public?: Partial<SelfEducationAttributes['public']>;
  answers?: SelfEducationAttributes['answers'];
  criteria?: CrossCheckCriteriaData[];
};
