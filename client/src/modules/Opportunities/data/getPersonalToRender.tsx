import { UserData } from '../models';
import capitalize from 'lodash/capitalize';
import { ResumeDtoMilitaryServiceEnum } from '@client/api';

export function getPersonalToRender(user: UserData) {
  const { selfIntroLink } = user;
  return [
    {
      title: 'English',
      value: user.englishLevel,
    },
    {
      title: 'Self Introduction',
      value: selfIntroLink ? (
        <a className="rs-link" target="_blank" rel="nofollow noreferrer" href={selfIntroLink}>
          {selfIntroLink}
        </a>
      ) : (
        'Not Available'
      ),
    },
    {
      title: 'Ready to work full time',
      value: user.fullTime ? 'Yes' : 'No',
    },
    {
      title: 'Ready to work from',
      value: user.startFrom,
    },
    {
      title: 'Military service status',
      value: user.militaryService ? capitalize(militaryServiceDictionary[user.militaryService]) : 'Unknown',
    },
    {
      title: 'Locations',
      value: user.locations ? user.locations.split(',').join(', ') : 'Unknown',
    },
  ];
}

const militaryServiceDictionary = {
  served: 'served',
  notLiable: 'not liable',
  liable: 'liable',
} satisfies {
  [key in ResumeDtoMilitaryServiceEnum]: string;
};
