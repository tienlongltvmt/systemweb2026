import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        width: 600
    },
    reAssignment: {
        width: 600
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
        fontWeight: '500',
        color: colors.systemBlack,
        fontSize: '16px',
        lineHeight:'150%',
        marginBottom: 8
    },
    textAccountIcon:{
        color:colors.brandMainC900,
        fontSize:'14px',
        fontWeight: '400',
    },
    boxProfile:{
        display:'flex',
        alignItems: 'center',
        marginTop:8,
    },
}));