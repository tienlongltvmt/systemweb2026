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
  TableRowData: {
    '& .MuiTableCell-root': {
      background: '#F8F9FE',
      fontWeight: 600,
    }
  },
  TableHead: {
    '& .MuiTableCell-root': {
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
    color: '#222222',
    fontSize: 14,
    fontWeight: 500
  },
  boxRating: {
    borderRadius: 16,
    border: '1px solid #E3E3E3',
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    marginBottom: 12
  },
  boxRatingName: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  boxRatingNameDetail: {
    display: 'flex',
    gap: 16,
    alignItems: 'center',
  },
  boxRatingNameDetailTitle: {
    color: 'black',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: '150%',
  },
  boxRatingNameDetailTime: {
    color: '#7C8694',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: '100%',
  },
  boxRatingItem: {
    display: 'flex',
    width: '100%',
    '& >div': {
      width: '30%'
    }
  },
  boxRatingItemTitle: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8
  },
  boxRatingItemTitleText: {
    fontWeight: '500',
    fontSize: 14,
    color: 'black',
    lineHeight: '150%'
  },
  boxRatingItemTitleTextRating: {
    fontWeight: 600,
    fontSize: 18,
    lineHeight: '150%',
    letterSpacing: 0,
  },
  boxRatingItemTitleAttitudeRating: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    '& p': {
      color: colors.systemBlack,
      fontWeight: 600,
      fontSize: 18,
      lineHeight: '150%',
      letterSpacing: 0,
    }
  },
  boxRatingItemTitleQualityRating: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
  }
}));
