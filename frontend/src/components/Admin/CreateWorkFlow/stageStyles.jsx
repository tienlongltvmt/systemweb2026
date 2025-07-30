import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  stepPlus: {
    display: 'flex',
  },
  divIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: '12px',
    marginLeft: 10,
  },
  boxIcon: {
    '& .MuiButtonBase-root': {
      width: 24,
      height: 24,
    },
    borderRadius: '50%',
    background: '#C4C4C4',
  },
}));
