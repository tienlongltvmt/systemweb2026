import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
  root: {
    height: 62,
    border: '1px solid #F4F4F4',
    borderRadius: '10px !important',
    backgroundColor: '#FFFFFF',
    boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32) !important'
  },
  styleTitleRating : {
    textAlign: 'center', 
    fontWeight: '500 !important', 
    fontSize: '14px !important', 
  },
  styleNumberRating: {
    fontSize: '16px !important',
    fontWeight: '700 !important',
  }
}));
