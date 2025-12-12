import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import { tooltipClasses } from '@mui/material';

export default makeStyles((theme)=>({
    titleDetail: {
        height:35,
        display:'flex',
        '&:hover': {
            cursor: 'pointer',
            textDecoration: 'none',
        },
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        alignItems:'center',
        wordWrap: 'break-word',
    },
    titleDetailStatus: {
        height:35,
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
    titleDetailProcess: {
        height:35,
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
        minWidth: 90,
        height:20,
        paddingLeft:7,paddingRight:7,
        backgroundColor:colors?.lightGreen,
        borderRadius:5,
        justifyContent: 'center',
        display:'flex',alignItems: 'center',
    },
    titleStatus:{
        fontSize:10,color:colors?.white,
        fontWeight:'400',
    },
    iconCell:{
        width:25,height:25,borderRadius:'50%'
    },
    iconTypeCell:{
        width:25,height:25
    },
    customTooltip: {
        [`& .${tooltipClasses.tooltip}`]: {
            backgroundColor: '#005FAF66',
            color: '#fff',
            fontSize: '12px',
            fontWeight: 400,
            borderRadius: '8px',
            top:10,
        },
        [`& .${tooltipClasses.arrow}`]: {
            '&::before': {
                backgroundColor: '#005FAF66',
            },
        },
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