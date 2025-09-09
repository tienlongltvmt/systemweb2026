import { colors } from '@constants/colors';
import { FONT_CONST } from '@constants/fontSize';

const styleButtonCommon = {
  width: 190,
  height: 50,
  padding: 0,
  borderRadius: 50,
  display:'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  ...FONT_CONST,
};

const titleStyles = {
  fontSize: '14px',
  paddingBottom: 0,
  lineHeight: '17px',
  ...FONT_CONST,
};
export const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
  buttonAdd: {
    ...styleButtonCommon,
    backgroundColor: colors.lightYellow,
    color: colors.white,
  },
  buttonImport: {
    ...styleButtonCommon,
    backgroundColor: '#FFFFFF !important',
    color: '#005FAF',
  },
  buttonExport: {
    ...styleButtonCommon,
    backgroundColor: colors.lightYellow,
    color: colors.white,
  },
  buttonDownload: {
    ...styleButtonCommon,
    color: colors.blueActive,
    backgroundColor: colors.white,
    border: 'unset',
    width: 110
  },
  buttonDeleteProject: {
    ...styleButtonCommon,
    color: colors.red,
    backgroundColor: colors.white,
    border: '1px solid #FF0000',
  },
  buttonRemove: {
    ...styleButtonCommon,
    backgroundColor: colors.darkGray,
    color: colors.white,
    border: '1px solid #75A7FB',
  },
  ButtonOutLine: {
    ...styleButtonCommon,
    backgroundColor: colors.white,
    border: '1px solid #949494',
    width: 162,
    height: 40
  },
  ButtonReject: {
    ...styleButtonCommon,
    backgroundColor: colors.white,
    border: '1px solid #EB5757',
    width: 162,
    height: 40
  },
  buttonOpen: {
    ...styleButtonCommon,
    backgroundColor: colors.darkGray,
    color: colors.white,
  },
  buttonAccept: {
    ...styleButtonCommon,
    backgroundColor: colors.darkGray,
    color: colors.white,
    width: 162,
    height: 40
  },
  buttonDelete: {
    ...styleButtonCommon,
    backgroundColor: colors.red,
    color: colors.white,
    width: 83,
  },
  buttonCreateProject: {
    ...styleButtonCommon,
    backgroundColor: colors.white,
    color: colors.green,
    border: '1px solid #219653',
  },
  buttonExportExcelProject: {
    ...styleButtonCommon,
    backgroundColor: '#219653',
    color: colors.white,
  },
  buttonImportExcel: {
    ...styleButtonCommon,
    backgroundColor: colors.lightGray,
    color: colors.white,
  },
  boxUrgency: {
    width: 140,
    height: 30,
    borderWidth: 1,
    orderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  boxNoUrgency: {
    width: 140,
    height: 30,
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  titleCreate: {
    ...titleStyles,
  },
  titleDelete: {
    ...titleStyles,
    color: colors.white,
  },
  titleCreateProject: {
    ...titleStyles,
    color: '#219653',
    width: 60,
    textDecoration: 'auto',
  },
  titleDownload: {
    ...titleStyles,
    color: '#005FAF',
    width: 100,
    textDecoration: 'auto',
    fontWeight: 400,
    lineHeight: '150%',
    marginLeft: '-6px'
  },
  titleDeleteProject: {
    ...titleStyles,
    color: '#FF0000',
    width: 40,
    textDecoration: 'auto',
  },
  titleImport: {
    ...titleStyles,
    color: '#005FAF !important',
    fontSize: 16,
    fontWeight: 600,
    lineHeight: '24px',
    marginLeft: '10px'
  },
  titleActive: {
    ...titleStyles,
    color: colors.white,
  },
  titleCloseActive: {
    ...titleStyles,
    color: colors.white,
  },
  titleDialog: {
    ...titleStyles,
    color: colors.white,
  },
  titleOutLine: {
    ...titleStyles,
    color: '#949494',
  },
  titleReject: {
    ...titleStyles,
    color: '#EB5757'
  }
};
