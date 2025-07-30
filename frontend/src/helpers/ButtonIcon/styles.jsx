import { makeStyles } from '@material-ui/styles';
import {colors} from '@constants/colors';
export default makeStyles((theme) => ({
    container: {
        minWidth: 37,
        height: 32, display: 'flex',
        justifyContent: 'center',
        alignItems:'center',
        backgroundColor:colors?.lightGray
    },
    iconSvg: {
        width: 20,
        height:20
    }
}));