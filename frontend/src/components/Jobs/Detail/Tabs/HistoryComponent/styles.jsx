import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  historyContainer: {
    display: 'flex',
    borderBottom: `1px solid ${colors.otherBorderC1}`,
    paddingBottom: 24,
    marginBottom: 24,
    gap: 50
  },
  historyContainerTime: {
    fontWeight: 400,
    fontSize: 14,
    lineHeight: '130%',
    letterSpacing: 0,
    color: colors.systemBlack,
    minWidth: 160,
    display: 'flex',
    // alignItems: 'center',
    gap: 12
  },
  historyContainerInfo: {
    display: 'flex',
    gap: 16,
    '& > img': {
      borderRadius: '50%',
      width: 48,
      height: 48
    }
  },
  historyContainerInfoName: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6
  },
  historyContainerInfoNameTitle: {
    fontWeight: 500,
    fontSize:18,
    lineHeight: '150%',
  },
  historyContainerInfoNameNote: {
    fontSize: 16
  },
  historyContainerMore: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    color: colors.brandSecondC1000,
    cursor: 'pointer'
  },
  pointName: {
    height: 16,
    width: 16,
    borderRadius: '50%',
    border: `1px solid ${colors.brandMainC1000}`
  },
  progressHistoryContent: {
    display: 'flex',
    gap: 16,
    flex: 1,
  },
  progressHistoryInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    flex: 1,
  },
  progressHistoryText: {
    fontWeight: 400,
    fontSize: 16,
    lineHeight: '150%',
    color: colors.systemBlack,
  },
  progressHistoryFiles: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  progressHistoryFileItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    '& > div': {
      width: 5,
      height: 5,
      background: '#005FAF',
      borderRadius: '50%',
    },
    '& > p': {
      fontWeight: 500,
      fontSize: 16,
      lineHeight: '180%',
      color: '#005FAF',
      cursor: 'pointer',
      flex: 1,
    }
  },
  progressHistoryViewMore: {
    fontStyle: 'italic',
    fontWeight: 400,
    fontSize: 16,
    lineHeight: '180%',
    color: '#005FAF',
    cursor: 'pointer',
  },
  progressCircleSmall: {
    position: 'relative',
    width: 60,
    height: 60,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressPercentageSmall: {
    fontWeight: 500,
    fontSize: 14.7,
    lineHeight: '150%',
    color: '#7C8694',
    zIndex: 1,
  },
}));
