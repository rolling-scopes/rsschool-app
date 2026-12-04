import { Session } from '@client/components/withSession';
import { CourseRole } from '@client/services/models';
import { isAdmin, isAnyCourseManager, isCourseManager, isPowerUser, isAnyMentor } from './user';

const mockSession: Session = {
  courses: {},
  githubId: 'test',
  id: 1,
  isAdmin: false,
  isHirer: false,
};

describe('User', () => {
  it('isAdmin', () => {
    expect(isAdmin({} as Session)).toBe(false);
    expect(isAdmin({ isAdmin: true } as Session)).toBe(true);
  });

  it('isAnyCourseManager', () => {
    expect(isAnyCourseManager({ ...mockSession, courses: { 1: { roles: [CourseRole.Manager] } } })).toBe(true);
    expect(isAnyCourseManager({ ...mockSession, courses: { 1: { roles: [CourseRole.Mentor] } } })).toBe(false);
  });

  it('isCourseManager', () => {
    expect(isCourseManager({ ...mockSession, courses: { 1: { roles: [CourseRole.Manager] } } }, 1)).toBe(true);
    expect(isCourseManager({ ...mockSession, courses: { 2: { roles: [CourseRole.Manager] } } }, 1)).toBe(false);
  });

  it('isPowerUser', () => {
    expect(isPowerUser({ ...mockSession, courses: { 1: { roles: [CourseRole.Manager] } } }, 1)).toBe(true);
    expect(isPowerUser({ ...mockSession, courses: { 1: { roles: [CourseRole.Supervisor] } } }, 1)).toBe(true);
    expect(isPowerUser({ ...mockSession, isAdmin: true } as Session, 0)).toBe(true);
    expect(isPowerUser({ ...mockSession, courses: { 1: { roles: [CourseRole.Supervisor] } } }, 2)).toBe(false);
  });

  it('isAnyMentor', () => {
    expect(isAnyMentor({ ...mockSession, courses: { 1: { roles: [CourseRole.Mentor] } } })).toBe(true);
    expect(isAnyMentor({ ...mockSession, courses: { 1: { roles: [] } } })).toBe(false);
  });
});
