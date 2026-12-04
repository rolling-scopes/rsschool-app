import { useState } from 'react';
import { Select, Typography } from 'antd';
import { GithubAvatar } from '@client/shared/components/GithubAvatar';
import { get, debounce } from 'lodash';
import { SelectProps } from 'antd/lib/select';
import type { SearchStudent } from '@client/services/course';

type Person = { id: number; githubId: string; name: string } | SearchStudent;

export type UserProps<Value = string> = SelectProps<Value> & {
  searchFn?: (value: string, onlyStudentsWithoutMentorShown?: boolean) => Promise<Person[]>;
  defaultValues?: Person[];
  keyField?: 'id' | 'githubId';
  showMentor?: boolean;
  onlyStudentsWithoutMentorShown?: boolean;
};

export function UserSearch<Value = string>(props: UserProps<Value>) {
  const {
    searchFn = defaultSearch,
    defaultValues,
    keyField,
    showMentor,
    onlyStudentsWithoutMentorShown,
    ...otherProps
  } = props;

  const [results, setResults] = useState<{ defaults: Person[] | undefined; people: Person[] } | null>(null);
  const data = results && results.defaults === defaultValues ? results.people : (defaultValues ?? []);

  const handleSearch = debounce(async (value: string) => {
    value = value.trim();
    if (value) {
      const data = await searchFn(value, onlyStudentsWithoutMentorShown);
      setResults({ defaults: defaultValues, people: data });
    } else {
      setResults(null);
    }
  }, 300);

  return (
    <Select
      showSearch
      allowClear
      {...otherProps}
      defaultValue={undefined}
      defaultActiveFirstOption={false}
      suffixIcon={defaultValues ? Boolean(defaultValues.length) : false}
      filterOption={false}
      onSearch={handleSearch}
      placeholder={defaultValues?.length ? 'Select...' : 'Search...'}
      notFoundContent={null}
    >
      {data.map(person => {
        const key = keyField ? get(person, keyField) : person.id;
        return (
          <Select.Option key={key} value={key}>
            <GithubAvatar size={24} githubId={person.githubId} /> {person.name} ({person.githubId})
            {showMentor && (person as SearchStudent).mentor ? (
              <Typography.Paragraph type="warning">
                Current mentor: {(person as SearchStudent).mentor?.githubId}
              </Typography.Paragraph>
            ) : (
              ''
            )}
          </Select.Option>
        );
      })}
    </Select>
  );

  async function defaultSearch(value: string) {
    return defaultValues?.filter(v => v.name.startsWith(value) || v.githubId.startsWith(value)) ?? [];
  }
}
