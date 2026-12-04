import { ColumnType } from 'antd/es/table';
import { ScoreStudentDto } from '@client/api';
import { GithubAvatar } from '@client/shared/components/GithubAvatar';
import { dateRenderer, getColumnSearchProps } from '@client/shared/components/Table';
import isArray from 'lodash/isArray';
import Link from 'next/link';

type Props = {
  taskColumns: ColumnType<ScoreStudentDto>[];
  githubId?: string | string[];
  name?: string | string[];
  cityName?: string | string[];
  mentor?: string | string[];
};

const getSearchProps = (key: string) => ({
  ...getColumnSearchProps(key),
  onFilter: undefined,
});

export function getColumns(props: Props): ColumnType<ScoreStudentDto>[] {
  const { githubId, name, cityName, mentor, taskColumns } = props;

  return [
    {
      title: '#',
      fixed: 'left',
      dataIndex: 'rank',
      key: 'rank',
      width: 50,
      sorter: true,
      render: (value: number) => (value >= 999_999 ? 'New' : value),
    },
    {
      title: 'GitHub',
      fixed: 'left',
      key: 'githubId',
      dataIndex: 'githubId',
      sorter: true,
      defaultFilteredValue: githubId ? (isArray(githubId) ? githubId : [githubId]) : undefined,
      width: 150,
      render: (value: string) => (
        <div>
          <GithubAvatar githubId={value} size={24} />
          &nbsp;
          <a target="_blank" href={`https://github.com/${value}`}>
            {value}
          </a>
        </div>
      ),
      ...getSearchProps('githubId'),
    },
    {
      title: 'Name',
      dataIndex: 'name',
      width: 150,
      key: 'name',
      sorter: true,
      defaultFilteredValue: name ? (isArray(name) ? name : [name]) : undefined,
      render: (value, record) => (
        <Link prefetch={false} href={`/profile?githubId=${record.githubId}`}>
          {value}
        </Link>
      ),
      ...getSearchProps('name'),
    },
    {
      title: 'City',
      dataIndex: 'cityName',
      width: 150,
      key: 'cityName',
      sorter: true,
      defaultFilteredValue: cityName ? (isArray(cityName) ? cityName : [cityName]) : undefined,
      ...getSearchProps('cityName'),
    },
    {
      title: 'Total',
      dataIndex: 'totalScore',
      width: 80,
      key: 'totalScore',
      sorter: true,
      render: (value: number) => <b>{value}</b>,
    },
    {
      title: 'Cross-Check',
      dataIndex: 'crossCheckScore',
      width: 90,
      key: 'crossCheckScore',
      sorter: true,
      render: (value: number) => <b>{value}</b>,
    },
    ...taskColumns,
    {
      title: 'Change Date',
      dataIndex: 'totalScoreChangeDate',
      width: 80,
      key: 'totalScoreChangeDate',
      sorter: true,
      render: dateRenderer,
    },
    {
      title: 'Mentor',
      dataIndex: ['mentor', 'githubId'],
      width: 150,
      key: 'mentor.githubId',
      sorter: true,
      defaultFilteredValue: mentor ? (isArray(mentor) ? mentor : [mentor]) : undefined,
      render: (value: string) => (
        <Link prefetch={false} href={`/profile?githubId=${value}`}>
          {value}
        </Link>
      ),
      ...getSearchProps('mentor.githubId'),
    },
  ];
}
