import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  /* ------- Khung chung ------- */
  root: {
    padding: '0 20px',
  },

  containerBox: {
    width: '100%',
    marginBottom: 104,
  },

  /* ------- Header ------- */
  rootHeader: {
    gap: 8,
    width: '100%',
    display: 'flex',
    paddingBottom: 8,
    borderBottom: '1px solid #E6E8EC',
    flexDirection: 'column',
    '& .MuiGrid-root': {
      padding: 0,
      borderBottom: 'unset',
    },
  },

  rootTitle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerBox: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerBox1: {
    // display: 'flex',
    marginBottom: 24,
  },

  heading: {
    fontWeight: 600,
    color: '#000',
    fontSize: 24,
    // maxWidth: 108,
    width: '100%',
    lineHeight: '185%',
    // marginRight: '-610px',
  },

  /* ------- Grid khối trái ------- */
  boxFirst: {},
  listBoxFirst: {},
  boxSecond: {
    marginTop: 32,
  },

  boxMargin: {
    // padding: '8px 0px',
    // paddingLeft: 0,
    '& .MuiFormControl-root': {
      minHeight: 'unset',
    },
  },

  fieldsetCustom: {
    border: '1px solid #CCC',
    borderRadius: 20,
    height: 46,
    marginTop: -7,
  },

  titleLegend: {
    fontSize: 10,
    fontWeight: 400,
    color: '#999',
  },

  boxAttachment: {
    float: 'right',
    border: '1px solid #CCC',
    borderRadius: 20,
    marginTop: -12,
    marginRight: -12,
    height: 40,
    width: 108,
    backgroundColor: '#FFF3CF',
  },

  titleChooseFile: {
    textAlign: 'center',
    padding: '10px 0',
    fontWeight: 400,
    fontSize: 14,
  },

  boxFile: {
    cursor: 'pointer',
    marginRight: 20,
  },

  groupFile: {
    display: 'flex',
    marginBottom: 10,
  },

  nameFile: {
    fontSize: 12,
    fontWeight: 500,
    color: '#75A7FB',
  },

  iconClose: {
    marginLeft: 20,
  },

  checkedCustom: {
    marginLeft: -5,
    '& .MuiTypography-body1': {
      fontSize: 14,
      fontWeight: 400,
      color: '#000',
    },
  },

  contentInput: {
    width: '100%',
    marginTop: -10,
  },

  boxPadding: {
    padding: '0 10px',
  },

  fieldsetCustomDisable: {
    border: '1px solid #CCC',
    borderRadius: 20,
    height: 46,
    marginTop: -7,
    backgroundColor: '#F5F5F5',
  },

  groupDelete: {
    float: 'right',
    display: 'flex',
    width: 42,
    height: 42,
    backgroundColor: '#F5F5F5',
    borderRadius: '0 0 4px 4px',
  },

  groupPlus: {
    float: 'left',
    display: 'flex',
    width: 42,
    height: 42,
    backgroundColor: '#F5F5F5',
    borderRadius: '0 0 4px 4px',
  },

  iconMinus: {
    textAlign: 'center',
    padding: '10px 11px 21px',
  },

  buttonLeft: {
    backgroundColor: '#999',
    borderRadius: 5,
    width: 165,
    cursor: 'pointer',
  },

  buttonRight: {
    backgroundColor: '#007FFF',
    borderRadius: 5,
    width: 165,
    marginLeft: 15,
    cursor: 'pointer',
  },

  titleButton: {
    textAlign: 'center',
    padding: '10px 0',
    color: '#FFF',
    fontWeight: 500,
    fontSize: 14,
  },

  /* ------- Footer cố định ------- */
  footer: {
    zIndex: 100,
    position: 'fixed',
    width: '100%',
    bottom: 0,
    left: 0,
    padding: '18px 16px',
    paddingLeft: 288,
    height: 60,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
    background: '#fff',
    '& .MuiButton-root': {
      width: '124px !important',
      height: '36px !important',
    },
    [theme.breakpoints.down('sm')]: {
      paddingLeft: 16,
    },
  },

  checkboxFooter: {
    display: 'flex',
    gap: 9,
  },

  groupButton: {
    display: 'flex',
    gap: 16,
    alignItems: 'center',
  },

  boxTextFiled: {
    '& .MuiTextField-root': {
      display: 'flex',
      alignItems: 'center',
      border: 'none',
      borderBottom: '1px solid gray',
      borderRadius: 0,
      background: '#F7F8FD',
      boxShadow: 'inset 0px -1px 0px rgb(0 0 0 / 25%)',
    },
  },

  filedAttributes: {
    display: 'flex',
    width: '100%',
  },

  listInfomationAttributes: {
    display: 'flex',
    flexWrap: 'wrap',
  },

  gridDate: {
    '& .MuiTypography-root': {
      marginBottom: 0,
    },
  },

  boxMarginTemplate: {
    '& .MuiTextField-root': {
      display: 'flex',
      alignItems: 'center',
      borderRadius: 10,
      background: '#FFF',
      border: '1px solid #D8D8D8',
      height: 36,
      '& .MuiInputBase-root': {
        height: 36,
      },
      '&::placeholder': {
        fontWeight: 400,
        fontSize: 14,
        lineHeight: '16px',
        color: '#646464',
      },
    },
  },

  /* ------- Cột phải: Thông tin bổ sung (giống NewWork) ------- */
  listGroup: {
    padding: '0 0 16px 0',
  },

  title: {
    lineHeight: 1.5,
    fontSize: '20px',
    fontWeight: 600,
    color: 'rgb(21, 21, 21)',
    cursor: 'pointer',
  },

  title_1: {
    marginTop: 13,
    lineHeight: '150%',
    fontSize: '16px !important',
    fontWeight: 500,
    color: '#151515',
  },

  gridGroup: {
    display: 'flex',
    flexDirection: 'column',
  },

  group: {
    gap: 12,
    display: 'flex',
    marginTop: 10,
    flexWrap: 'wrap',
    [theme.breakpoints.down(750)]: {
      flexDirection: 'column',
    },
  },

  Button: {
    minWidth: 107,
    height: 40,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    lineHeight: '150%',
    padding: '12px 20px 12px 12px',
    fontWeight: 400,
    letterSpacing: 0,
    boxShadow: 'unset',
    background: '#fff',
    border: '1px solid #E3E3E3',
    textTransform: 'none',
    '&:hover': {
      boxShadow: 'none',
      border: '1px solid #005FAF !important',
    },
  },

  /* ------- Responsive header ------- */
  '@media(max-width:500px)': {
    rootTitle: {
      flexDirection: 'column',
      alignItems: 'unset',
      justifyContent: 'unset',
      '& .MuiBox-root': {
        width: '100% !important',
        justifyContent: 'unset',
      },
      '& .MuiGrid-root': {
        justifyContent: 'start !important',
      },
    },
  },
}));
