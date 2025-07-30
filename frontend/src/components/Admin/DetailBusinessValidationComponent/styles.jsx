import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  root: {
    padding: 36,
    marginBottom:12
  },
  boxSteps: {
    marginTop: 31,
    width: 696,
    height: 32,
    background: ' #74A4FF',
    borderRadius: '5px',
    paddingLeft: 19,
    paddingTop: 8,
    paddingBottom: 5,
    display: 'flex',
    alignItems: 'center',
    '& .MuiSvgIcon-root': {
      color: '#ffffff',
      marginRight: 20,
    },
  },
  titleStep: {
    fontStyle: 'normal',
    fontWeight: 'normal',
    fontSize: '14px',
    lineHeight: '19px',
    color: '#FFFFFF',
    marginRight: 11,
  },
  boxContent: {
    marginTop: 31,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  contentTitle: {
    margin: 0,
    fontWeight: 500,
    fontSize: 14,
    lineHeight: '16px',
    color:'#292D32'
  },
  contentText: {
    paddingRight: 20,
    // display:'inline-flex',
  },
  text:{
    fontWeight: 500,
    fontSize: 14,
    lineHeight: '21px',
    color: "#4F4F4F"
  },
  oneMore:{
    paddingLeft:4,
    fontSize: 14,
    lineHeight: '21px',
    color: "#4C8AFF",
    cursor:'pointer'
  },
  footer: {
    height: 60,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '18px 36px',
    boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
    background: '#ffffff',
  },
  checkboxFooter: {
    display: 'flex',
    gap: 9,
  },
  groupButton: {
    display: 'flex',
    gap: 16,
  },
  listTab:{
    margin:'12px 0',
  }
}));
