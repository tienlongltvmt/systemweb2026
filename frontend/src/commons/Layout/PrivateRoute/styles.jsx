import { makeStyles } from '@material-ui/core/styles';
import {colors} from '@constants/colors';
export default makeStyles((theme)=>({
    toolbar: {
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        height:'100vh',
        backgroundColor: 'white',
    },
    content: {
        flexGrow: 1,
    },
}));