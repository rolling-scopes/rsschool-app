import { ExpirationState } from '../constants';
import { useExpiration } from './useExpiration';

const mockCurrentTime = 1_664_564_110_455;

describe('useExpiration', () => {
  beforeAll(() => {
    vi.useFakeTimers().setSystemTime(mockCurrentTime);
  });

  afterAll(() => {
    vi.useRealTimers();
  });

  it('should correctly return NotExpired status', () => {
    const addition = 30 * 24 * 60 * 60 * 1000;
    const mockExpiresIn30Days = String(mockCurrentTime + addition);
    expect(useExpiration(mockExpiresIn30Days)).toStrictEqual({
      expirationDateFormatted: '2022-10-30',
      expirationState: ExpirationState.NotExpired,
    });
  });

  it('should correctly return NearlyExpired status', () => {
    const addition = 1 * 24 * 60 * 60 * 1000;
    const mockExpiresIn1Day = String(mockCurrentTime + addition);
    expect(useExpiration(mockExpiresIn1Day)).toStrictEqual({
      expirationDateFormatted: '2022-10-01',
      expirationState: ExpirationState.NearlyExpired,
    });
  });

  it('should correctly return Expired status', () => {
    const addition = 1 * 24 * 60 * 60 * 1000;
    const mockExpiresIn1DayBefore = String(mockCurrentTime - addition);
    expect(useExpiration(mockExpiresIn1DayBefore)).toStrictEqual({
      expirationDateFormatted: '2022-09-29',
      expirationState: ExpirationState.Expired,
    });
  });
});
