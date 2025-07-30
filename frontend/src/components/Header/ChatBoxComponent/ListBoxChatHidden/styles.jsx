import {makeStyles} from '@material-ui/styles';
import {colors  } from '@constants/colors';

export default makeStyles((theme)=>({
    root:{
        width:36,
        height:36,
        borderRadius:"50%",
        backgroundRepeat: "no-repeat",
        backgroundSize: "auto",
        position: "absolute",
        right: 10,
        zIndex: 999999,
        bottom: 24,
        border: "1px solid #FFFFFF",
    }
}));