export const DEFAULT_COURSE_ICONS = {
  javascript: {
    active: '/static/svg/disciplines/javascript.svg',
    archived: '/static/svg/disciplines/javascript-archived.svg',
    label: 'Javascript',
  },
  angular: {
    active: '/static/svg/disciplines/angular.svg',
    archived: '/static/svg/disciplines/angular-archived.svg',
    label: 'Angular',
  },
  reactjs: {
    active: '/static/svg/disciplines/reactjs.svg',
    archived: '/static/svg/disciplines/reactjs-archived.svg',
    label: 'Reactjs',
  },
  android: {
    active: '/static/svg/disciplines/android.svg',
    archived: '/static/svg/disciplines/android-archived.svg',
    label: 'Android',
  },
  ios: {
    active: '/static/svg/disciplines/ios.svg',
    archived: '/static/svg/disciplines/ios-archived.svg',
    label: 'iOS',
  },
  nodejs: {
    active: '/static/svg/disciplines/nodejs.svg',
    archived: '/static/svg/disciplines/nodejs-archived.svg',
    label: 'Nodejs',
  },
  ml: {
    active: '/static/svg/disciplines/machine-learning.svg',
    archived: '/static/svg/disciplines/machine-learning-archived.svg',
    label: 'Machine learning',
  },
  nodejsAws: {
    active: '/static/svg/disciplines/nodejs-aws.svg',
    archived: '/static/svg/disciplines/nodejs-aws-archived.svg',
    label: 'Nodejs In AWS',
  },
} satisfies Record<string, { active: string; archived: string; label: string }>;

export function getCourseIcon(id: string) {
  return Object.hasOwn(DEFAULT_COURSE_ICONS, id)
    ? DEFAULT_COURSE_ICONS[id as keyof typeof DEFAULT_COURSE_ICONS]
    : undefined;
}
