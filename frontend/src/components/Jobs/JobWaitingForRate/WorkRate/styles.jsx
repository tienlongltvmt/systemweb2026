import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        width: 600
    },
    reAssignment: {
        width: 600
    },
    boxMargin: {
        marginTop: 14,
    },
    textFill: {
        padding: '4px 6px',
        backgroundColor: '#E7E7E7',
        cursor: 'pointer',
        color: '#000000',
        marginRight: 8,
        borderRadius: 5
    },
    textAccountName:{
        fontWeight: "bold",
        color:"#292D32",
        fontSize: "18px",
        lineHeight:" 20px"
    },
    textAccountIcon:{
        color:'#888888',
        fontSize:'12px',
        fontWeight: 'bold',
    },
    boxProfile:{
        display:'flex',
        alignItems: 'center',
        marginTop:8,
    },
}));