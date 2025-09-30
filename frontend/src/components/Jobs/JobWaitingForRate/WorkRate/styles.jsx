import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        width: 600
    },
    reAssignment: {
        width: 600
    },
    boxMarginAttitude: {
        '& .MuiRating-root label.MuiRating-label': {
            width: '20%'
        }
    },
    textFill: {
        padding: '6px 12px',
        backgroundColor: '#E0E0E0',
        cursor: 'pointer',
        color: '#3B4B5F',
        marginRight: 8,
        borderRadius: 8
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