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
    color: '#222222',
    fontSize: 14,
    fontWeight: 500
  },
  historySLAContainer: {
    padding: 20,
    borderRadius: 16,
    background: colors.white,
    border: `1px solid ${colors.otherBorderC1}`,
    display: 'flex',
    marginBottom: 16,
    gap: 16,
    '& > img': {
      borderRadius: '50%',
      objectFit: 'cover',
      width: 44,
      height: 44,
    }
  },
  historySLAContainerInfo: {
    width: '100%',
  },
  historySLAContainerInfoHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  historySLAContainerInfoHeaderName: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2
  },
  titleName: {
    fontWeight: 600,
    fontSize: 14,
    lineHeight: '150%',
    letterSpacing: 0,
    color: colors.systemBlack,
  },
  positionName: {
    fontWeight: 400,
    fontSize: 14,
    lineHeight: '150%',
    letterSpacing: 0,
    color: colors.brandMainC600,
  },
  historySLAContainerInfoHeaderDate: {
    display: 'flex',
    gap: 12,
    alignItems: 'center',
  },
  historySLAContainerInfoDetail: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    marginTop: 8,
    paddingBottom: 16,
    borderBottom: '1px solid #EAEBEE',
    marginBottom: 16
  },
  historyDeadlineContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    justifyContent: 'center',
    borderRadius: 16,
    background: colors.brandThirdC100,
    padding: 16
  },
  historyDeadlineItem: {
    display: 'flex',
    gap: 8
  },
  historyDeadlineItemTitle: {
    fontSize: 14,
    lineHeight: '150%',
    letterSpacing: 0,
    color: colors.systemBlack,
  },
  historyDeadlineItemValue: {
    fontWeight: 600,
    fontSize: 14,
    lineHeight: '150%',
    letterSpacing: 0,
    color: colors.systemBlack,
  },
  historySLAContainerInfoDetailItem: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  ItemContent: {
    display: 'flex',
    gap: 8,
    '& > img': {
      width: 24,
      height: 24
    }
  },
  AppUserContent: {
    display: 'flex',
    gap: 12,
    alignItems: 'center',
    '& > img': {
      width: 24,
      height: 24,
      borderRadius: '50%',
    },
    '& > p': {
      fontWeight: 500,
      fontSize: 14,
      color: colors.systemBlack,
      lineHeight: '150%',
      letterSpacing: 0,
    }
  },
  actionButton: {
    display: 'flex',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingTop: 16,
    borderTop: `1px solid ${colors.brandMainC100}`,
    marginTop: 16
  },
  statusRefuse: {
    height: 33,
    width: 73,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    background: colors.systemLightOrange,
    color: colors.systemOrange,
    fontWeight: 400,
    fontSize: 14,
    lineHeight: '150%'
  },
  statusApp: {
    height: 33,
    width: 84,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    background: '#C5FFE2',
    color: '#007E0F',
    fontWeight: 400,
    fontSize: 14,
    lineHeight: '150%'
  },
  statusDefault: {
    height: 33,
    width: 93,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    background: colors.brandThirdC100,
    color: colors.brandThirdC800,
    fontWeight: 400,
    fontSize: 14,
    lineHeight: '150%'
  },
  errorTextReason: {
    color: colors.redC1,
  },
  statusAppText: {
    fontWeight: 400
  }
}));
