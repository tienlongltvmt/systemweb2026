import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  resizing: {
    display: 'inline-block',
    background: '#F3F6F9',
    width: 5,
    height: '100%',
    position: 'absolute',
    right: 0,
    top: 0,
    transform: 'translateX(50%)',
    zIndex: 1,
    '&:hover': {
      backgroundColor: '#bdbdbd',
    },
  },
  Table: {
    '& .MuiTableCell-root': {
      textAlgin: 'left',
    },
    '& .MuiPaginationItem-root': {
      background: '#007FFF !important',
    },
  },
  TableRowData:{
    '& .MuiTableCell-root':{
        background: '#F8F9FE',
        fontFamily: 'Roboto',
        fontWeight: 600,
    }
  },
  TableHead: {
    '& .MuiTableCell-root': {
      // borderBottom: '1px dashed #E6E8EC !important',
      // color: '#6F7092',
      fontFamily: 'Noto Sans,sans-serif',
    },
    '& .MuiCheckbox-indeterminate': {
      color: '#4F4F4F !important',
    },
  },
  TableBody: {
    '& .MuiTableCell-root': {
      borderBottom: '1px dashed #E6E8EC !important',
      fontFamily: 'Noto Sans,sans-serif',
      color: '#393A5C',
    },
  },
  rootPagination: {
    '& .Mui-selected': {
      color: '#FFFFFF',
      backgroundColor: '#007FFF !important',
      border: '1px solid #FFFFFF',
      borderRadius: '4px',
    },
  },
  noDataBox: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  noData: {
    width: 360,
    height: 200,
  },
  noDataText: {
    color: '#3338',
    fontSize: 18,
  },
}));
