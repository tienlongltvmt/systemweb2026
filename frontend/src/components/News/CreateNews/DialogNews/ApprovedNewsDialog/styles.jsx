import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    warning:{
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        width:"100%",
        gap:50,
    },
    warningText:{
        fontSize:20,
        lineHeight:"30px",
        fontWeight:500,
        color:'#292D32',
    }
}));