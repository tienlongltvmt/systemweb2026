import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

//button Actions
export default makeStyles((theme) => ({
  buttonContainer: {
    width: 131,
    height: 32,
    backgroundColor: colors?.lightGray,
    display: 'flex',
    flexDirection: 'row',
    borderWidth: 0,
    alignItems: 'self-end',
  },
  iconSvg: {
    width: 15,
    height: 15,
    marginLeft: 10,
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    textAlign: 'center',
    margin: 0,
    paddingBottom: 2,
  },
  placeHolder: { color: colors?.black, fontSize: 14 },
  placeHolderDisable: { color: colors?.black },
}));
