import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  rootPopup: {
    zIndex: 1050,
    position: 'absolute',
    background: '#ffffff',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    padding: 45,
    borderRadius: 4,
    border: 'none',
    outline: 'none',
  },
  titlePopup: {
    fontWeight: 'bold',
    fontSize: '24px',
    lineHeight: '32px',
    fontFamily: 'Noto Sans,sans-serif',
    display: 'flex',
    alignItems: 'center',
    textAlign: 'center',
    color: '#393A5C',
    justifyContent: 'center',
    margin: '16px 0',
  },
  contentPopup: {
    display: 'flex',
    alignItems: 'center',
    textAlign: 'center',
    color: '#000',
    justifyContent: 'center',
  },
  footer: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    gap: 16,
    '& .MuiButton-root': {
      width: '118px',
      height: '36px',
      borderRadius: '4px',
    },
  },
  closeButton:{
    position: "absolute",
    top: 10,
    right: 10,
  }
 
}));
