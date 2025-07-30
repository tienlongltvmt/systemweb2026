import  { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root:{
        borderRadius: '40px',
        '&:first-child': {
            borderLeftWidth:1,
        },
        '&:last-child': {
            borderRightWidth:1,
        },
    },
    listItem: {
        '&.MuiListItem-dense':{
            paddingTop: '6px',
            paddingBottom: '6px',
            alignItems:'center'
        }
    },
    buttonFilter: {
        width: 40,
        minWidth:40,
        height: 40,
        borderRadius: 40,
        padding: 0,
        borderWidth: 1, borderColor: colors?.dimWhite,
        borderStyle:'solid',
        '& focus': {
            borderColor:colors?.blueActive,},
        '&:hover': {
            borderColor:colors?.blueActive,},
    },
    iconFilter: {
        width: 16, height: 16
    },
    headerContainer:{
        width: '21vw', height: 50, backgroundColor: colors?.lightYellow,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingLeft:15,borderRadius:0
    },
    headerRowInfo: {
        display: 'flex', width: '80%', alignItems: 'center'
    },
    headerAvatar: {
        width: 40, height: 40, borderRadius: 20, backgroundColor: colors?.dimGray
    },
    headerChatName:{
        fontSize: 14, fontWeight: '400', color: colors?.white, paddingLeft:15,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
    },
    headerBtnExtend: {
        width: 35, height: 35, backgroundColor: colors?.lightYellow
    },
    headerIconExtend: {
        width: 32, height: 32,
    },
    underline: {
        '&&&:before': {
            borderBottom: 'none'
        },
        '&&:after': {
            borderBottom: 'none'
        }
    },
    footerContainer: {
        width: '21vw', 
        // height:'44px', 
        borderWidth: 0,
        display: 'flex', 
        alignItems: 'center', justifyContent: 'space-between',
        borderTopWidth: 1.5, borderColor: colors?.borderGray, borderStyle: 'solid'
    },
    footerBoxLeft: {
        display: 'flex', alignItems: 'center', width: '90%'
        , float: 'left'
    },
    btnAttach: {
        width: 40, height: 40
    },
    iconAttach: {
        width: 10, height: 20
    },
    btnSend: {
        width:40, height: 40
    },
    iconSend: {
        width: 18, height: 18
    },
    inputMessage: {
    },
    bodyContainer: {
        width: '21vw', 
        overFlowX:'auto'
    },
   
    bodyItemChat: {
        width: '100%', height: 'auto',
        display: 'flex', margin: 0, marginBottom: 5,
        justifyContent:'flex-start'
        
    },
    bodyItemMyChat: {
        width: '100%', height: 'auto',
        display: 'flex', margin: 0, marginBottom: 8,
        justifyContent:'flex-end'
    },
    listText: {
        paddingLeft:10
    },
    boxTxtChat: {
        maxWidth: '100%',
        backgroundColor: colors?.smokeWhite,
        alignSelf: 'flex-start', padding: 5, marginBottom: 3,
        fontSize: 12, fontWeight: '400', color: colors?.dimBlack, 
        borderRadius:6
        // borderTopRightRadius:6,
        // borderBottomRightRadius:6,
        // '&:first-child': {
        // },
        // '&:last-child': {
        //     marginBottom:0
        // },
    },
    boxTxtMyChat: {
        maxWidth: '100%',
        backgroundColor: colors?.backgroundChat,
        padding: 5, marginBottom: 5,
        fontSize: 12, fontWeight: '400', color: colors?.dimBlack,
        borderRadius:6,
        flexWrap:'wrap'
        // borderBottomLeftRadius: 6,
        // borderTopLeftRadius:6,
        // '&:first-child': {
        // },
        // '&:last-child': {
        //     marginBottom:0
        // },
    },
    avatarChat: {
        width:24,height:24,borderRadius:12
    },
    txtNameChat: {
        fontSize: 12, fontWeight: '500',
        color:colors?.lightGray
    },
    txtChat:{
        fontSize: 12, fontWeight: '400', color: colors?.dimBlack
    },
    boxPoper:{
        backgroundColor:'white',
        marginLeft:10
    },
    bodyFileAttach:{
        maxWidth:200,
        height:45 , padding:'5px 10px 5px 10px',borderRadius:5,
        alignItems:'center',
        display:'flex' , backgroundColor:colors?.backgroundChat,
        marginBottom:5
    },
    bodyIconFile:{
        width:25,height:25,
        cursor:'pointer'
    },
    bodyTxtNameFile:{
        fontSize:12,fontWeight:'700',
        paddingLeft:5,
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        justifyContent:'space-around',
        cursor:'pointer'
    },
    bodyTxtEndFile:{
        fontSize:12,fontWeight:'700',
        cursor:'pointer'
    },
    bodyBreakTime:{
        width: '100%', display: 'flex', alignItems: 'center',
        justifyContent: 'center', marginTop:15 ,marginBottom:5
    },
    bodyTxtBreakTime:{
        fontSize: 12, fontWeight: '400', color: colors?.black, textAlign: 'center'
    },
    bodyBoxMyChat:{
        maxWidth: '70%' ,display:'flex',flexDirection:'column',alignItems:'flex-end'
        ,paddingRight:5 
    },
    bodyBoxAnotherChat:{
        width: 24, height: 24, marginLeft: 10, marginRight: 10
        ,alignSelf:'flex-end',justifySelf:'flex-end',borderRadius:12
    },
    bodyTxtUsername:{
        fontSize: 12, fontWeight: '500', color: colors?.lightGray
    },
    bodyBoxListAnotherChat:{
        display:'flex',flexDirection:'column',alignItems:'flex-start'
    },
}));