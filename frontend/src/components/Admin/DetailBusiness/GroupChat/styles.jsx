import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    titleBox:{
        fontSize: 16,
        fontWeight: 500,
        color: colors?.black,
    },
    titleButton:{
        fontSize:14, fontWeight:'400',
        color:colors?.blue
    },
    iconAccount:{
        borderRadius: '50%',
        backgroundColor: '#C4C4C4',
        width: 32,
        height: 32
    },
    listAccount: {
        display:'flex',
        flexDirection:'column',
        width:'100%',
    },
    groupChatHeader:{
        width:'100%',
        display:'flex',
        justifyContent: 'space-between',
        alignItems:'center'
    },
    itemChat:{
        width:'100%',display:'flex',
        justifyContent:'space-between',
        alginItems:'center',paddingTop:18,
        cursor:'pointer'
    },
    boxLeft:{
        display:'flex',alignItems:'center'
        ,width:'80%'
    },
    boxNameChat:{
        marginLeft: 12 ,
        width:'85%'
    },
    txtName:{
        fontSize: 14, fontWeight: 400,
        color:colors?.black,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
    },
    txtLastMessage:{
        fontSize: 12,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
    },
    txtDateSend:{
        fontSize:12,fontWeight:'400',
        color:colors?.cloudGray,
        float: 'right' }
}));