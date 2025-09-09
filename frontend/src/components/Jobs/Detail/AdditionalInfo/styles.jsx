import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  root: {
    marginTop: 23,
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
  }
}));
