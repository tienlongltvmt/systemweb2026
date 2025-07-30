import { makeStyles } from '@material-ui/styles';
import { FONT_CONST } from '@constants/fontSize';


export default makeStyles((theme) => ({
  BoxSearchInput:{
    width: '100%', height: 40,
    "& .MuiBox-root":{
      paddingTop:0,
    },
    "& .makeStyles-search-255":{
      height:"40px !important" 
    }
  }
}));
