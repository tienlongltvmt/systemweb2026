import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  // '@global': {
  //   '.MuiDialog-paperFullWidth': {
  //     width: '880px',
  //     height: '650px',
  //     borderRadius: '4px',
  //   },
  //   '.MuiBackdrop-root': {
  //     backgroundColor: 'rgba(0, 0, 0, 0.1)',
  //   },
  //   '.MuiPaper-elevation24': {
  //     boxShadow: 'none',
  //   },
  //   '.MuiDialog-scrollPaper': {
  //     marginLeft: '8rem',
  //   },
  //   '.MuiDialogActions-root': {
  //     justifyContent: 'center',
  //     padding: '0'
  //   },
  //   '.MuiDialogTitle-root':{
  //     padding: '0'
  //   },
  //   '.MuiTypography-h6': {
  //     fontSize: '24px',
  //     Weight: '700',
  //   },
  //   '.MuiInputBase-input': {
  //     height: '0px',
  //     width: '800px',
  //   },
  //   '.select__control css-3qyfea-control': {
  //     height: '50px',
  //   },
  // },
  container: {},
  headerContainer: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    borderWidth: 0,
  },

  headerFilter: {
    width: '3%',
    backgroundColor: colors?.lightGray,
    '& focus': {
      backgroundColor: colors.mediumGray,
    },
    '&:hover': {
      backgroundColor: colors.mediumGray,
    },
  },

  hover: {
    '&:hover': {
      backgroundColor: '#fef9ec !important',
    },
  },

  headerSearch: {
    width: '97%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: colors?.smokeWhite,
    marginLeft: 10,
    paddingLeft: 10,
    paddingRight: 22,
    paddingTop: 20,
    paddingBottom: 20,
  },
  headerSelect: {
    width: '100%',
    display: 'flex',
    alignItems: 'flex-end',
    gap: 16,
    '& .MuiFormControl-root': {
      width: 250,
    },
    '& .select__control': {
      width: 250,
    },
    '& .MuiTypography-body1': {
      // fontSize: 16,
    },
    '& .select__placeholder': {
      '& .MuiTypography-root': {
        fontSize: 14,
        fontWeight: 400,
        color: '#ccced2',
        fontStyle: 'italic',
      },
    },
  },
  headerSelectBot: {
    width: '100%',
    marginTop: 20,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerSelectBotIpad: {
    width: '100%',
    marginTop: 20,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerSelectBottomIpad: {
    width: '70%',
    marginTop: 20,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginLeft: '-2%',
  },
  iconFilter: {
    width: 16.7,
    height: 16.7,
  },
  headerSearchTitle: {
    fontSize: 24,
    fontWeight: '400',
    color: colors?.black,
    marginBottom: 25,
    marginTop: -10,
  },

  diaLogForm: {
    '& .MuiPaper-root': {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    },
  },

  //////////////////////////
  formControl: {
    '& .MuiFormControl-marginNormal': {
      marginTop: 0,
      marginBottom: 0,
    },
    minHeight: 40,
  },
  Table: {
    '& .MuiTableCell-root': {
      textAlgin: 'left',
    },
    '& .MuiPaginationItem-root': {
      background: '#007FFF !important',
    },
  },
  TableBody: {
    '& .MuiTableCell-root': {
      borderBottom: '1px dashed #E6E8EC !important',

      color: '#393A5C',
    },
  },
  TableRowHeader: {
    '& .MuiTableCell-root': {
      textAlgin: 'left !important',
      '&:nth-of-type(2)': {
        padding: 16,
      },
    },
  },
  checkBoxSelected: {
    height: 24,
    width: 24,
  },

  TableContainer: {
    width: '100%',
    display: 'block',
    height: '100%',
    overflowX: 'auto',
  },
  TableHead: {
    '& .MuiTableCell-root': {
      // borderBottom: "1px dashed #E6E8EC !important",
      // lineHeight: '20px',
      // color: '#6F7092',
    },
    '& .MuiCheckbox-indeterminate': {
      color: '#4F4F4F !important',
    },
  },
  textDefault: {
    lineHeight: '20px',
    color: '#000',
  },
  rootPagination: {
    '& .Mui-selected': {
      color: '#FFFFFF',
      backgroundColor: '#007FFF !important',
      border: '1px solid #FFFFFF',
      borderRadius: '4px',
    },
  },
  statusActionValidated: {
    backgroundColor: '#cbf5cd',
    color: '#0eab38',
    height: 30,
    width: 80,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: '1rem',
  },
  statusActionExpire: {
    backgroundColor: '#f5d2d0',
    color: '#e82f25',
    height: 30,
    width: 90,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: '1rem',
  },
  footer:{
    display:'flex',
    justifyContent:'center',
    alignItems:'center',
    gap:16,
  },
  groupAction:{
    display: 'flex',
    alignItems: 'center',
    gap:16,
    margin: '16px 0'
  },
  clone:{
    "& .MuiBox-root":{
      justifyContent:'flex-start'
    }
  }
}));
