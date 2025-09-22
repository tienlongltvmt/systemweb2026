import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  warning: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    width: '100%',
  },
  warningText: {
    fontWeight: 400,
    fontSize: 16,
    lineHeight: '150%',
    letterSpacing: 0,
    textAlign: 'center',
    color: colors.systemBlack,
    padding: '0 46px'
  }
}));