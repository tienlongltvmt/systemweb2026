import Roboto from './Roboto-Regular.ttf';
import RobotoBold from './Roboto-Bold.ttf';
import RobotoMedium from './Roboto-Medium.ttf';

const svn = {
    fontFamily: 'Roboto',
    fontStyle: 'normal',
    fontDisplay: 'swap',
    fontWeight: 400,
    src: `
  local('Roboto'),
  local('Roboto-Regular'),
  url(${Roboto}) format('truetype')
`,
    unicodeRange:
  `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC
  , U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF UTF-8`,
};
export const svnRoboto = {
    ...svn,
    src: `
    local('Roboto'),
    local('Roboto-Regular'),
    url(${Roboto}) format('truetype')
  `,
};
export const svnRobotoBold = {
    ...svn,
    fontWeight: 700,
    src: `
    local('Roboto'),
    local('Roboto-Bold'),
    url(${RobotoBold}) format('truetype')
  `,
};
export const svnRobotoMedium = {
    ...svn,
    fontWeight: 500,
    src: `
    local('Roboto'),
    local('Roboto-Medium'),
    url(${RobotoMedium}) format('truetype')
  `,
};
