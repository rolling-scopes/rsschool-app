export type ScoreTableFilters = {
  githubId?: string[];
  name?: string[];
  'mentor.githubId'?: string[];
  cityName?: string[];
  activeOnly: boolean;
};

export type ScoreOrderField =
  | 'rank'
  | 'totalScore'
  | 'crossCheckScore'
  | 'githubId'
  | 'name'
  | 'cityName'
  | 'mentor'
  | 'totalScoreChangeDate';

export type ScoreOrder = {
  field: ScoreOrderField;
  order: 'ascend' | 'descend';
};

export type ScoreTableSort = {
  columnKey?: ScoreOrderField | 'mentor.githubId';
  order?: ScoreOrder['order'];
};
