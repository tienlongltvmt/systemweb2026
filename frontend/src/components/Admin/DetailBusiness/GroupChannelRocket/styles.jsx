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
        float: 'right' 
    },
    root: {
        width: 460
    },
    reAssignment: {
        width: 460
    },
    componentChild: {
        width: '100%',
        padding: '15px 24px',
        marginBottom: 8
    },
    imgAvatar: {
        width: 40, height: 40, borderRadius: 20,
        resize:'center'
    },
    blockSearch: {
        marginTop: 20,
        width: 700
    },
    listStaff: {
        marginTop: 20,
        marginBottom: 10
    },
    staffInfo: {
        display: 'flex',
        alignItems:'center',
        justifyContent:'space-between',
        width: '100%', 
        height: 60, 
        backgroundColor: colors?.smokeWhite,
        paddingLeft:15,
        paddingRight:20,
        margin:'10px 0',
        borderRadius: 5
    },
    divNoData: {
        display: 'flex',
        alignItems:'center',
        justifyContent:'center',
        width: '100%', 
        backgroundColor: colors?.white,
        margin:'10px 0',
    },
    checkCircleIcon: {
        width:30,height:30
    },
    txtNameStaff: {
        fontSize:16,fontWeight:'500'
    },
    txtDepartmentName: {
        fontSize: 14, fontWeight: '400',
        color: colors?.darkGray
    },
    formInfoStaff: {
        paddingLeft: 14,
    },
    inputField: {
        borderRadius: 20,
        height: 46,
        width: '100%',
        display: 'flex',
        alignContent: 'center',
        paddingLeft: 15
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
    },
    contentInput:{
        width:'100%',
        padding:'0px 10px 0px 10px'
    }
}));