import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  root: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12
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
    color: colors.brandThirdC900,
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
