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
        fontWeight: 400,
        fontSize: 16,
        lineHeight: '150%',
        letterSpacing: 0,
        textAlign: 'center',
        color: '#151515'
    }
}));