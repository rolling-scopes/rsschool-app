import { Select, SelectProps } from 'antd';
import { UpdateUserDtoLanguagesEnum } from '@client/api';

const languageNames = new Intl.DisplayNames(['en'], { type: 'language' });
const languages = Object.values(UpdateUserDtoLanguagesEnum);
const options = languages
  .map(value => ({ value, label: getLanguageName(value) ?? value }))
  .sort((a, b) => a.label.localeCompare(b.label, 'en'));

export function getLanguageName(language: UpdateUserDtoLanguagesEnum) {
  return languageNames.of(language);
}

export function getLanguageCodes(values: string[]) {
  // Older profiles store English display names instead of language codes
  return values.flatMap(value => {
    const option = options.find(
      language => language.value.toLowerCase() === value.toLowerCase() || language.label === value,
    );
    return option ? [option.value] : [];
  });
}

export function SelectLanguages({ placeholder = 'Select languages', ...props }: SelectProps) {
  return <Select mode="multiple" placeholder={placeholder} optionFilterProp="label" options={options} {...props} />;
}
