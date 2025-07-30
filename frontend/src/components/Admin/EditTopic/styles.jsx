import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  '@global': {
    '.MuiOutlinedInput-input': {
     padding: '11.5px 14px'
    },
  },
  headerSearchTitle: {
    fontSize: 24,
    fontWeight: '400',
    color: colors?.black,
    marginBottom: 25,
    marginTop: -10,
  },
  root: {
    padding: '0px 20px',
  },
  containerBox: {
    width: '100%',
    "& .MuiTableHead-root":{
      "& .MuiTableCell-root":{
        backgroundColor:'#F5F7FD',
      }
    }
  },
  boxFirst: {
    backgroundColor: '#F5F5F5',
    borderRadius: 5,
  },
  listBoxFirst: {
    // padding: '20px 20px'
    gap: '12px',
  },
  boxSecond: {
    // marginTop: 17
  },
  boxMargin: {
    padding: '4px 4px',
    marginBottom: 10,
  },
  boxTextFiled:{
    padding: '4px 4px',
    marginBottom: 10,
    "& .MuiTypography-root":{
      margin:0
    }
  },
  fieldsetCustom: {
    border: '1px solid #CCCCCC',
    borderRadius: 20,
    height: 46,
  },
  titleLegend: {
    fontSize: 10,
    fontWeight: 400,
    color: '#999999',
  },
  boxAttachment: {
    float: 'right',
    border: '1px solid #CCCCCC',
    borderRadius: 20,
    marginTop: -12,
    marginRight: -12,
    height: 40,
    width: 108,
    backgroundColor: '#FFF3CF',
  },
  titleChooseFile: {
    textAlign: 'center',
    padding: '10px 0px',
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
    '& .MuiTypography-body1': {
      fontSize: 14,
      fontWeight: 400,
      color: '#000000',
    },
  },
  contentInput: {
    width: '100%',
    marginTop: -10,
  },
  boxPadding: {
    padding: '0px 10px',
  },
  fieldsetCustomDisable: {
    border: '1px solid #CCCCCC',
    borderRadius: 20,
    height: 46,
    marginTop: -7,
    backgroundColor: '#F5F5F5',
  },
  fieldsetCustomInArray: {
    border: '1px solid #CCCCCC',
    borderRadius: 20,
    height: 46,
    marginTop: -7,
    backgroundColor: '#ffffff',
  },
  groupDelete: {
    float: 'right',
    display: 'flex',
    width: 42,
    height: 42,
    backgroundColor: '#F5F5F5',
    borderRadius: '0px 0px 4px 4px',
  },
  groupPlus: {
    float: 'left',
    display: 'flex',
    width: 42,
    height: 42,
    backgroundColor: '#F5F5F5',
    borderRadius: '0px 0px 4px 4px',
  },
  iconMinus: {
    textAlign: 'center',
    padding: '10px 11px 21px 11px',
  },
  buttonLeft: {
    backgroundColor: '#999999',
    borderRadius: 5,
    width: 165,
    cursor: 'pointer',
  },
  buttonRight: {
    backgroundColor: '#007FFF',
    borderRadius: 5,
    width: 165,
    marginLeft: 15,
  },
  titleButton: {
    textAlign: 'center',
    padding: '10px 0px',
    color: '#FFFFFF',
    fontWeight: 500,
    fontSize: 14,
  },
  '@media (max-width: 1280px)': {
    containerBox: {
      width: '85%',
    },
  },
  '@media (max-width: 1115px)': {
    containerBox: {
      width: '90%',
    },
  },
  boxIcon: {
    width: '83%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    border: '1px dashed rgba(25, 118, 210, 0.5)',
    borderRadius: '5px',
    cursor: 'pointer',
    transition:
      ' background-color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, box-shadow 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, border-color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms, color 250ms cubic-bezier(0.4, 0, 0.2, 1) 0ms',
    color: 'rgb(25, 118, 210)',
  },
  tabStyles: {
    width: "100%",
    // marginTop:-10,
    marginTop: 10,
  },
  TabsStyles: {
    backgroundColor: 'white',
    height: 39,
    width: 'auto',
    padding: 0,
    fontSize: 16,
    color: colors?.black,
    marginLeft: 10,
    '& .MuiTabs-indicator': {
      height: 4,
      backgroundColor: '#007FFF',
    },
    '& .MuiTab-wrapper': {
      color: '#000',
    },
    '& .Mui-selected': {
      fontWeight: '600',
    },
    '& .MuiTab-root': {
      minWidth: 60,
    },
  },
  buttonTabStyles: {
    marginRight: 39,
    fontSize: 14,
    height: 39,
    padding: 0,
    zIndex: 1,
  },
  statusContainer: {
    display: 'flex',
    marginTop: 26,
    marginLeft: 10,
    marginBottom: 40,
    width: '100%',
  },
  buttonAdd: {
    width: 120,
    height: 40,
    backgroundColor: colors?.lightYellow,
    padding: 0,
    paddingLeft: 4,
    marginLeft: 4,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    color: colors?.white,
  },
  filedNumber: {},
  selectMulti:{
    "& .MuiSelect-select":{
      fontSize:14,
      fontFamily: "Noto Sans,sans-serif",
      fontWeight: 400,
      lineHeight: 1.43,
  
    }
  },
  autoComplete:{
    "& .MuiOutlinedInput-root":{
      height:40
    }
  },
  searchField: {
    "& .css-dpjnhs-MuiInputBase-root-MuiOutlinedInput-root":{
      padding: "16.5px 26px",
    },
    "& .MuiOutlinedInput-notchedOutline":{
      borderRadius: 0,
      border: "none",
      outline: "none",
      borderBottom: "1px solid gray",
    }
  },
  boxDescription:{
    padding: '4px 4px',
    marginBottom: 10,
    width:"85%",
    paddingRight:16,
  },
}));
