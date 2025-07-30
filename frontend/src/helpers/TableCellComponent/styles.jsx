import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    titleDetail: {
        height:32,
        display:'flex',
        color: colors?.dimBlue,
        '&:hover': {
            cursor: 'pointer',
            textDecoration: 'none',
        },
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        justifyContent:'space-around'
    },
    TableCellContainer:{
        paddingTop: 0,
    },
    TitleContent: {
        height:40
    },
    boxIcon:{
        display:'flex',
        justifyContent: 'center',
        alignItems: 'baseline',
    },
    iconEditStyle:{
        width:18,
        height:18,
        color:colors?.dimBlue,
    },
    iconButton: {
        height:40  
    },
    iconDetailStyle:{
        width:25,
        height: 25,
        '&:hover': {
            backgroundColor:'initial',
        },
    },
    iconSlaStyle:{
        width:20,
        height: 20,
        '&:hover': {
            backgroundColor:'initial',
        },
    },
    iconRate: {
        width: 30, height: 30,
        borderRadius:15   
    },
    btnRate:{
        height:32,borderRadius:5,
        backgroundColor:colors?.lightYellow
    },
    txtRate:{
        fontSize:14,
        fontWeight:'400',
        color:colors?.white
    }
}));