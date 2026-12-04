import { fromPartial } from '@total-typescript/shoehorn';
import { CourseRole, IUserSession } from '@entities/session';
// Mirrored from server/src/routes/profile/__test__/permissions.test.ts to prove business-logic equivalence
import { getPermissions, defineRole, getProfilePermissionsSettings, getFullName } from './permissions';

const mockSession = {
  id: 1,
  githubId: 'githubId',
  isHirer: false,
  isAdmin: false,
  courses: {
    '1': {
      mentorId: 1,
      studentId: 2,
      roles: [],
    },
    '2': {
      mentorId: 1,
      studentId: 2,
      roles: [],
    },
    '11': {
      mentorId: 1,
      studentId: 2,
      roles: [],
    },
  },
} as IUserSession;

describe('getPermissions', () => {
  it('Should be an instance of Function', () => {
    expect(getPermissions).toBeInstanceOf(Function);
  });
  describe('Should return permissions object with all keys equal "false"', () => {
    it('if "isProfileOwner" is "false" and no "role" and "permissions" have passed', () => {
      expect(
        getPermissions({
          isProfileOwner: false,
          isAdmin: false,
        }),
      ).toEqual({
        isProfileVisible: false,
        isAboutVisible: false,
        isEducationVisible: false,
        isEnglishVisible: false,
        isEmailVisible: false,
        isTelegramVisible: false,
        isWhatsAppVisible: false,
        isSkypeVisible: false,
        isPhoneVisible: false,
        isContactsNotesVisible: false,
        isLinkedInVisible: false,
        isPublicFeedbackVisible: false,
        isMentorStatsVisible: false,
        isStudentStatsVisible: false,
        isStageInterviewFeedbackVisible: false,
        isCoreJsFeedbackVisible: false,
        isConsentsVisible: false,
        isExpellingReasonVisible: false,
      });
    });
  });
  describe('Should return permissions object depends on "role" and "permissions" have passed', () => {
    describe('if "isProfileOwner" is "false"', () => {
      it('"role" is "all" and some "permissions" set with "all" = "true"', () => {
        expect(
          getPermissions({
            isProfileOwner: false,
            isAdmin: false,
            role: 'all',
            permissions: {
              isProfileVisible: { all: true },
              isAboutVisible: { all: true, mentor: true, student: true },
              isEducationVisible: { all: true, mentor: true, student: true },
              isEnglishVisible: { all: false, student: false },
              isEmailVisible: { all: true, student: true },
              isTelegramVisible: { all: false, student: false },
              isSkypeVisible: { all: true, student: true },
              isPhoneVisible: { all: false, student: false },
              isContactsNotesVisible: { all: true, student: true },
              isLinkedInVisible: { all: false, mentor: false, student: false },
              isPublicFeedbackVisible: { all: true, mentor: true, student: true },
              isMentorStatsVisible: { all: true, mentor: true, student: true },
              isStudentStatsVisible: { all: true, student: true },
            },
          }),
        ).toEqual({
          isProfileVisible: true,
          isAboutVisible: true,
          isEducationVisible: true,
          isEnglishVisible: false,
          isEmailVisible: true,
          isTelegramVisible: false,
          isWhatsAppVisible: false,
          isSkypeVisible: true,
          isPhoneVisible: false,
          isContactsNotesVisible: true,
          isLinkedInVisible: false,
          isPublicFeedbackVisible: true,
          isMentorStatsVisible: true,
          isStudentStatsVisible: true,
          isStageInterviewFeedbackVisible: false,
          isCoreJsFeedbackVisible: false,
          isConsentsVisible: false,
          isExpellingReasonVisible: false,
        });
      });
      it('"role" is "mentor" and some "permissions" set with "mentor" = "true"', () => {
        expect(
          getPermissions({
            isProfileOwner: false,
            isAdmin: false,
            role: 'mentor',
            permissions: {
              isProfileVisible: { all: true },
              isAboutVisible: { all: false, mentor: true, student: false },
              isEducationVisible: { all: false, mentor: false, student: true },
              isEnglishVisible: { all: false, student: false },
              isEmailVisible: { all: false, student: true },
              isTelegramVisible: { all: false, student: false },
              isSkypeVisible: { all: false, student: true },
              isPhoneVisible: { all: false, student: false },
              isContactsNotesVisible: { all: true, student: true },
              isLinkedInVisible: { all: false, mentor: false, student: false },
              isPublicFeedbackVisible: { all: false, mentor: true, student: true },
              isMentorStatsVisible: { all: false, mentor: true, student: true },
              isStudentStatsVisible: { all: false, student: true },
            },
          }),
        ).toEqual({
          isProfileVisible: true,
          isAboutVisible: true,
          isEducationVisible: false,
          isEnglishVisible: true,
          isEmailVisible: true,
          isTelegramVisible: true,
          isWhatsAppVisible: true,
          isSkypeVisible: true,
          isPhoneVisible: true,
          isContactsNotesVisible: true,
          isLinkedInVisible: false,
          isPublicFeedbackVisible: true,
          isMentorStatsVisible: true,
          isStudentStatsVisible: true,
          isStageInterviewFeedbackVisible: true,
          isCoreJsFeedbackVisible: true,
          isConsentsVisible: false,
          isExpellingReasonVisible: true,
        });
      });
      it('"role" is "student" and some "permissions" set with "student" = "true"', () => {
        expect(
          getPermissions({
            isProfileOwner: false,
            isAdmin: false,
            role: 'student',
            permissions: {
              isProfileVisible: { all: true },
              isAboutVisible: { all: false, mentor: true, student: true },
              isEducationVisible: { all: false, mentor: false, student: false },
              isEnglishVisible: { all: false, student: false },
              isEmailVisible: { all: false, student: false },
              isTelegramVisible: { all: false, student: true },
              isSkypeVisible: { all: false, student: true },
              isPhoneVisible: { all: false, student: false },
              isContactsNotesVisible: { all: true, student: true },
              isLinkedInVisible: { all: false, mentor: false, student: false },
              isPublicFeedbackVisible: { all: false, mentor: true, student: true },
              isMentorStatsVisible: { all: false, mentor: true, student: true },
              isStudentStatsVisible: { all: false, student: true },
            },
          }),
        ).toEqual({
          isProfileVisible: true,
          isAboutVisible: true,
          isEducationVisible: false,
          isEnglishVisible: false,
          isEmailVisible: false,
          isTelegramVisible: true,
          isWhatsAppVisible: true,
          isSkypeVisible: true,
          isPhoneVisible: false,
          isContactsNotesVisible: true,
          isLinkedInVisible: false,
          isPublicFeedbackVisible: true,
          isMentorStatsVisible: true,
          isStudentStatsVisible: true,
          isStageInterviewFeedbackVisible: false,
          isCoreJsFeedbackVisible: false,
          isConsentsVisible: false,
          isExpellingReasonVisible: false,
        });
      });
      it('"role" is "coursemanager" and some "permissions" set with "coursemanager" = "true"', () => {
        expect(
          getPermissions({
            isProfileOwner: false,
            isAdmin: false,
            role: 'coursemanager',
            permissions: {
              isProfileVisible: { all: true },
              isAboutVisible: { all: false, mentor: true, student: true },
              isEducationVisible: { all: false, mentor: false, student: false },
              isEnglishVisible: { all: false, student: false },
              isEmailVisible: { all: false, student: false },
              isTelegramVisible: { all: false, student: true },
              isSkypeVisible: { all: false, student: true },
              isPhoneVisible: { all: false, student: false },
              isContactsNotesVisible: { all: true, student: true },
              isLinkedInVisible: { all: false, mentor: false, student: false },
              isPublicFeedbackVisible: { all: false, mentor: true, student: true },
              isMentorStatsVisible: { all: false, mentor: true, student: true },
              isStudentStatsVisible: { all: false, student: true },
            },
          }),
        ).toEqual({
          isProfileVisible: true,
          isAboutVisible: true,
          isEducationVisible: true,
          isEnglishVisible: true,
          isEmailVisible: true,
          isTelegramVisible: true,
          isWhatsAppVisible: true,
          isSkypeVisible: true,
          isPhoneVisible: true,
          isContactsNotesVisible: true,
          isLinkedInVisible: true,
          isPublicFeedbackVisible: true,
          isMentorStatsVisible: true,
          isStudentStatsVisible: true,
          isStageInterviewFeedbackVisible: true,
          isCoreJsFeedbackVisible: true,
          isConsentsVisible: true,
          isExpellingReasonVisible: true,
        });
      });
      it('"role" is "coursesupervisor" makes profile and contacts visible (no "permissions" passed)', () => {
        // Covers the `role === 'coursesupervisor' && permission === 'isProfileVisible'` branch
        // in getPermissions plus the coursesupervisor branch of accessToContacts.
        expect(
          getPermissions({
            isProfileOwner: false,
            isAdmin: false,
            role: 'coursesupervisor',
          }),
        ).toEqual({
          isProfileVisible: true,
          isAboutVisible: false,
          isEducationVisible: false,
          isEnglishVisible: true,
          isEmailVisible: true,
          isTelegramVisible: true,
          isWhatsAppVisible: true,
          isSkypeVisible: true,
          isPhoneVisible: true,
          // NOTE: stays false because accessToContacts checks the typo'd key
          // 'isContactsNodesVisible' (should be 'isContactsNotesVisible').
          isContactsNotesVisible: false,
          isLinkedInVisible: false,
          isPublicFeedbackVisible: false,
          isMentorStatsVisible: false,
          isStudentStatsVisible: false,
          isStageInterviewFeedbackVisible: false,
          isCoreJsFeedbackVisible: false,
          isConsentsVisible: false,
          isExpellingReasonVisible: false,
        });
      });
    });
    describe('if "isProfileOwner" is "true"', () => {
      it('"role" is "all" and all "permissions" set with "all" = "false"', () => {
        expect(
          getPermissions({
            isProfileOwner: true,
            isAdmin: false,
            role: 'all',
            permissions: {
              isProfileVisible: { all: false },
              isAboutVisible: { all: false, mentor: false, student: false },
              isEducationVisible: { all: false, mentor: false, student: false },
              isEnglishVisible: { all: false, student: false },
              isEmailVisible: { all: false, student: false },
              isTelegramVisible: { all: false, student: false },
              isSkypeVisible: { all: false, student: false },
              isPhoneVisible: { all: false, student: false },
              isContactsNotesVisible: { all: false, student: false },
              isLinkedInVisible: { all: false, mentor: false, student: false },
              isPublicFeedbackVisible: { all: false, mentor: false, student: false },
              isMentorStatsVisible: { all: false, mentor: false, student: false },
              isStudentStatsVisible: { all: false, student: false },
            },
          }),
        ).toEqual({
          isProfileVisible: true,
          isAboutVisible: true,
          isEducationVisible: true,
          isEnglishVisible: true,
          isEmailVisible: true,
          isTelegramVisible: true,
          isWhatsAppVisible: true,
          isSkypeVisible: true,
          isPhoneVisible: true,
          isContactsNotesVisible: true,
          isLinkedInVisible: true,
          isPublicFeedbackVisible: true,
          isMentorStatsVisible: true,
          isStudentStatsVisible: true,
          isStageInterviewFeedbackVisible: false,
          isCoreJsFeedbackVisible: false,
          isConsentsVisible: true,
          isExpellingReasonVisible: false,
        });
      });
    });
  });
});

describe('defineRole', () => {
  it('Should be an instance of Function', () => {
    expect(defineRole).toBeInstanceOf(Function);
  });

  describe('Should return user role', () => {
    it('"student", if user is a student', () => {
      expect(
        defineRole({
          relationsRoles: {
            student: 'dima',
            mentors: ['andrey', 'dasha'],
            interviewers: ['sasha', 'max'],
            stageInterviewers: ['alex'],
            checkers: ['masha', 'ivan'],
          },
          registryCourses: null,
          studentCourses: null,
          session: mockSession,
          userGithubId: 'dima',
        }),
      ).toBe('student');
    });
    it('"mentor", if user is an assigned mentor', () => {
      expect(
        defineRole({
          relationsRoles: {
            student: 'dima',
            mentors: ['andrey', 'dasha'],
            interviewers: ['sasha', 'max'],
            stageInterviewers: ['alex'],
            checkers: ['masha', 'ivan'],
          },
          registryCourses: null,
          studentCourses: null,
          session: mockSession,
          userGithubId: 'andrey',
        }),
      ).toBe('mentor');
    });
    it('"mentor", if user is an interviewer', () => {
      expect(
        defineRole({
          relationsRoles: {
            student: 'dima',
            mentors: ['andrey', 'dasha'],
            interviewers: ['sasha', 'max'],
            stageInterviewers: ['alex'],
            checkers: ['masha', 'ivan'],
          },
          registryCourses: null,
          studentCourses: null,
          session: mockSession,
          userGithubId: 'max',
        }),
      ).toBe('mentor');
    });
    it('"mentor", if user is a stage-interviewer', () => {
      expect(
        defineRole({
          relationsRoles: {
            student: 'dima',
            mentors: ['andrey', 'dasha'],
            interviewers: ['sasha', 'max'],
            stageInterviewers: ['alex'],
            checkers: ['masha', 'ivan'],
          },
          registryCourses: null,
          studentCourses: null,
          session: mockSession,
          userGithubId: 'alex',
        }),
      ).toBe('mentor');
    });
    it('"mentor", if user is assigned for checking a task', () => {
      expect(
        defineRole({
          relationsRoles: {
            student: 'dima',
            mentors: ['andrey', 'dasha'],
            interviewers: ['sasha', 'max'],
            stageInterviewers: ['alex'],
            checkers: ['masha', 'ivan'],
          },
          registryCourses: null,
          studentCourses: null,
          session: mockSession,
          userGithubId: 'masha',
        }),
      ).toBe('mentor');
    });
    it('"coursementor", if user is a mentor at the same course where requested user is a student', () => {
      expect(
        defineRole({
          relationsRoles: null,
          registryCourses: null,
          studentCourses: [{ courseId: 1 }, { courseId: 11 }],
          session: mockSession,
          userGithubId: 'denis',
        }),
      ).toBe('coursementor');
    });
    it('"coursemanager", if user is mentor waiting confirmation and current user is coursemanager', () => {
      expect(
        defineRole({
          relationsRoles: null,
          registryCourses: [{ courseId: 1 }],
          studentCourses: null,
          session: fromPartial<IUserSession>({
            courses: { 1: { roles: [CourseRole.Manager] } },
          }),
          userGithubId: 'denis',
        }),
      ).toBe('coursemanager');
    });
    it('"coursesupervisor", if user is a supervisor on a registry course', () => {
      expect(
        defineRole({
          relationsRoles: null,
          registryCourses: [{ courseId: 1 }],
          studentCourses: null,
          session: fromPartial<IUserSession>({
            courses: { 1: { roles: [CourseRole.Supervisor] } },
          }),
          userGithubId: 'denis',
        }),
      ).toBe('coursesupervisor');
    });
    it('"coursemanager", if user is a manager on a student course', () => {
      expect(
        defineRole({
          relationsRoles: null,
          registryCourses: null,
          studentCourses: [{ courseId: 1 }],
          session: fromPartial<IUserSession>({
            courses: { 1: { roles: [CourseRole.Manager] } },
          }),
          userGithubId: 'denis',
        }),
      ).toBe('coursemanager');
    });
    it('"coursemanager", if user is a supervisor on a student course', () => {
      // NOTE: the supervisor-on-student-course branch returns 'coursemanager', not 'coursesupervisor'.
      expect(
        defineRole({
          relationsRoles: null,
          registryCourses: null,
          studentCourses: [{ courseId: 1 }],
          session: fromPartial<IUserSession>({
            courses: { 1: { roles: [CourseRole.Supervisor] } },
          }),
          userGithubId: 'denis',
        }),
      ).toBe('coursemanager');
    });
    it('"all", if user has relations but is neither the student nor any kind of mentor', () => {
      // Covers the false branch of the mentor-set membership check in defineRole.
      expect(
        defineRole({
          relationsRoles: {
            student: 'dima',
            mentors: ['andrey', 'dasha'],
            interviewers: ['sasha', 'max'],
            stageInterviewers: ['alex'],
            checkers: ['masha', 'ivan'],
          },
          registryCourses: null,
          studentCourses: null,
          session: mockSession,
          userGithubId: 'stranger',
        }),
      ).toBe('all');
    });
    it('"all", if user is not a mentor at the same course where requested user is a student', () => {
      expect(
        defineRole({
          relationsRoles: null,
          registryCourses: null,
          studentCourses: [{ courseId: 1 }],
          session: { ...mockSession, courses: { 1: { roles: [] } } },
          userGithubId: 'denis',
        }),
      ).toBe('all');
    });
    it('"all", if user if student has not registered to any course', () => {
      expect(
        defineRole({
          relationsRoles: null,
          registryCourses: null,
          studentCourses: null,
          session: mockSession,
          userGithubId: 'denis',
        }),
      ).toBe('all');
    });
  });
});

describe('getProfilePermissionsSettings', () => {
  it('Should be an instance of Function', () => {
    expect(defineRole).toBeInstanceOf(Function);
  });

  it('Should not mutate param "permissions"', () => {
    const permissions = {
      isProfileVisible: { all: true },
    };
    const permissionsSettings = getProfilePermissionsSettings(permissions);

    expect(permissions).toEqual({ isProfileVisible: { all: true } });
    expect(permissionsSettings).not.toEqual({ isProfileVisible: { all: true } });
  });

  it('Should return permissions settings with defaults if all have not been passed', () => {
    const permissions = {
      isProfileVisible: { all: false },
      isAboutVisible: { all: true, mentor: true, student: true },
      isEducationVisible: { all: true, mentor: true, student: true },
    };
    const permissionsSettings = getProfilePermissionsSettings(permissions);

    expect(permissionsSettings).toEqual({
      isProfileVisible: { all: false },
      isAboutVisible: { all: true, mentor: true, student: true },
      isEducationVisible: { all: true, mentor: true, student: true },
      isEnglishVisible: { all: false, student: false },
      isEmailVisible: { all: false, student: true },
      isTelegramVisible: { all: false, student: true },
      isSkypeVisible: { all: false, student: true },
      isPhoneVisible: { all: false, student: true },
      isContactsNotesVisible: { all: false, student: true },
      isLinkedInVisible: { all: false, mentor: false, student: false },
      isPublicFeedbackVisible: { all: false, mentor: false, student: false },
      isMentorStatsVisible: { all: false, mentor: false, student: false },
      isStudentStatsVisible: { all: false, student: false },
    });
  });
});

describe('getFullName', () => {
  it('Should be an instance of Function', () => {
    expect(getFullName).toBeInstanceOf(Function);
  });

  it('joins first and last name with a space', () => {
    expect(getFullName('John', 'Doe', 'githubId')).toBe('John Doe');
  });

  it('omits an empty last name', () => {
    expect(getFullName('John', '', 'githubId')).toBe('John');
  });

  it('omits an empty first name', () => {
    expect(getFullName('', 'Doe', 'githubId')).toBe('Doe');
  });

  it('falls back to githubId when both names are empty', () => {
    // Covers the `|| githubId` fallback branch.
    expect(getFullName('', '', 'githubId')).toBe('githubId');
  });
});
