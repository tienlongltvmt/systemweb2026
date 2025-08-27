import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    titleDetail: {
        height:30,
        display:'flex',
        '&:hover': {
            cursor: 'pointer',
            textDecoration: 'none',
        },
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        alignItems:'center'
    },
    titleDetailStatus: {
        height:30,
        display:'flex',
        '&:hover': {
            cursor: 'pointer',
            textDecoration: 'none',
        },
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        alignItems:'center',
    },
    titleDetailProcess: {
        height:30,
        display:'flex',
        '&:hover': {
            cursor: 'pointer',
            textDecoration: 'none',
        },
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        alignItems:'center',
        justifyContent: 'center',
    },
    boxIcon:{
        display:'flex',
        alignItems: 'baseline',
    },
    
    iconDetailStyle:{
        width:20,
        height: 20,
        '&:hover': {
            backgroundColor:'initial',
        },
        '&:last-child': {
            marginLeft:6,
        },
    },
    boxStatusWork:{
        height:33,
        backgroundColor:colors?.lightGreen,
        borderRadius:8,
        padding: '6px 12px',
        justifyContent: 'center',
        display:'flex',alignItems: 'center',
    },
    titleStatus:{
        color: 'inherit',
        fontWeight:'400',
        lineHeight: '150%',
    },
    iconCell:{
        width:25,height:25,borderRadius:'50%'
    },
    iconTypeCell:{
        width:25,height:25
    },
    subTitle:{
        fontWeight:'400',
        fontSize: 16,
        color: colors?.black,
        paddingBottom:5,
        textOverflow:'ellipsis',
        overflow: 'hidden',
        whiteSpace:'nowrap',
        width:'90%'
    },
    subTitleTooltips:{
        fontWeight:'400',
        fontSize: 16,
        color: colors?.black,
        paddingBottom:5,
        width:'90%'
    },
    tooltipsTitle:{
        fontWeight:'400',
        fontSize: 14,
        color: colors?.black,
    },
    iconTooltips:{
        width:15,height:15,marginRight:8
    },
    boxTooltips:{
        display:'flex', flexDirection:'column',
        justifyContent:'center',padding:'10px 15px 10px 15px'
    },
    boxPhone:{
        display:'flex',alignItems: 'center',
        marginBottom:6
    },
}));