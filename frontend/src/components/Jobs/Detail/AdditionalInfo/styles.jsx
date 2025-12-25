import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12
  },
  progressContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 16px 16px 24px',
    gap: 12,
    background: '#F2F6FA',
    borderRadius: 16,
    marginBottom: 16
  },
  progressContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12
  },
  progressInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2
  },
  progressTitle: {
    fontWeight: 600,
    fontSize: 16,
    lineHeight: '140%',
    color: '#151515'
  },
  progressLastUpdate: {
    fontWeight: 400,
    fontSize: 14,
    lineHeight: '150%',
    color: '#64768B'
  },
  progressButton: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '4px 28px',
    border: '1px solid #005FAF',
    borderRadius: 50,
    cursor: 'pointer',
    width: 'fit-content'
  },
  progressButtonText: {
    fontWeight: 500,
    fontSize: 12,
    lineHeight: '150%',
    color: '#005FAF'
  },
  progressCircle: {
    position: 'relative',
    width: 60,
    height: 60,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center'
  },
  progressPercentage: {
    fontWeight: 500,
    fontSize: 16,
    lineHeight: '150%',
    color: '#7C8694',
    zIndex: 1
  },
  boxContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6
  },
  titleItem: {
    fontWeight: 400,
    fontSize: '14px',
    lineHeight: '150%',
    letterSpacing: '0px',
    color: '#333333e3',
    marginBottom: 6
  },
  valueItem: {
    fontWeight: 400,
    fontSize: '16px',
    lineHeight: '150%',
    letterSpacing: '0px',
    color: colors.systemBlack,
  },
  divider: {
    height: 1,
    color: colors.otherBorderC1,
    padding: '0 40px',
    marginLeft: 0,
    width: '100%'
  },
  changePassword: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    gap: 8,
    '& .titleChangePassword': {
      color: colors.systemBlack,
      fontWeight: 600,
      fontSize: 24,
      lineHeight: '150%',
      letterSpacing: '0px',
    },
    '& .subTitleChangePassword': {
      color: colors.systemBlack,
      fontWeight: 400,
      fontSize: 16,
      lineHeight: '150%',
      letterSpacing: '0px',
    }
  },
  titleContainer: {
     color: colors.systemBlack,
     fontWeight: 600,
     fontSize: 20,
     lineHeight: '140%',
     letterSpacing: '0px',
     marginBottom: 8,
  }
}));
