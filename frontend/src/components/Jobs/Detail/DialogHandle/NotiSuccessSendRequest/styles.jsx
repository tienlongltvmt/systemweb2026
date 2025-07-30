import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    warning:{
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        width:"100%",
    },
    warningText:{
        fontSize:14,
        lineHeight:"20px",
        fontWeight:500,
        color:'#292D32',
        maxWidth: 400,
        textAlign: "center",
    }
}));