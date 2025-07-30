import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  root: {
    margin: 20,
    display: 'flex',
    flexDirection: 'column',
    gap: 25,
  },
  listBoxFirst: {
    display: 'flex',
    gap: 24,
    alignItems: 'center',
    '& .MuiTypography-root': {
      marginBottom: 0,
    },
  },
  gridDate: {
    '& .MuiFormControl-root': {
      minHeight: 61,
    },
  },
  headerSearchTitle: {
    fontSize: 24,
    fontWeight: '400',
    color: colors?.black,
    marginBottom: 25,
    marginTop: -10,
  },
}));
