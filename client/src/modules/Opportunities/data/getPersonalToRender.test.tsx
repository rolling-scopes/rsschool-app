import { fromPartial } from '@total-typescript/shoehorn';
import { UserData } from '../models';
import { getPersonalToRender } from './getPersonalToRender';

describe('getPersonalToRender', () => {
  it('should return correct data in case all values are present', () => {
    const mockUserData = fromPartial<UserData>({
      englishLevel: 'b1',
      fullTime: true,
      locations: 'Minsk Belarus',
      militaryService: 'notLiable',
      selfIntroLink: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      startFrom: '2022-09-24',
    });

    const view = getPersonalToRender(mockUserData);
    expect(view).toMatchSnapshot();
  });

  it('should correctly handle missing values', () => {
    const mockUserData = {
      englishLevel: null,
      fullTime: false,
      locations: null,
      militaryService: null,
      selfIntroLink: null,
      startFrom: null,
    } as UserData;

    const view = getPersonalToRender(mockUserData);
    expect(view).toMatchSnapshot();
  });
});
