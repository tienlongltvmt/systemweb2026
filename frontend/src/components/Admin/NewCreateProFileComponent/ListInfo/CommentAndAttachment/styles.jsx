import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    contentInput:{
        width:'100%',
        height:'100%'
    },
    tabStyles:{
        width: 360,
    },
    TabsStyles:{
        backgroundColor: 'FBFBFB',
        height: 39,
        width: 'auto',
        padding: 0,
        color: 'black',
        '& .MuiTabs-indicator':{
            height: 2,
            backgroundColor: '#007FFF',
        },
        '& .MuiTab-textColorInherit.Mui-selected':{
            color:'#007FFF'
        },
       
    },
    buttonTabStyles:{
        marginRight: 39,
        fontSize: 14,
        height: 39,
        padding: 0,
        zIndex: 1,
        textTransform:'uppercase'
    },
    boxRight:{
        width:'90%',
        marginLeft: 16
    },
    groupFlex:{
        display:'flex'
    },
    groupFlexValue:{
        display:'flex',marginLeft:'5%'
    },
    titleFile:{
        fontSize: 12,
        fontWeight: 400,
        color: '#333333',
        marginRight: 16
    },
    timeFile:{
        fontSize: 12,
        fontWeight: 400,
        color:'#999999',
        display: 'flex'
    },
    nameAccount:{
        fontWeight: 400,
        fontSize: 12,
        color: '#999999',
        marginLeft: 6
    },
    iconAccount:{
        borderRadius: '50%',
        width: 34,
        height: 34
    },
    boxInputContainer:{
        padding: '20px 22px',
        border: '1px solid rgba(0, 0, 0, 0.2)',
        borderRadius: 5, height: 96 
    },
    boxInput:{
        padding: '12px 16px 28px 16px',
        marginTop: -20 
    },
    boxFloatRight:{ 
        float: 'right', display: 'flex',
        alignItems:'center',
        width:'100%',
        justifyContent:'flex-end',
    },
    iconAttach:{
        width:6.5,height:12
    },
    txtAttach:{ 
        fontSize: 12, 
        fontWeight: '400', 
        color: '#333333', marginLeft: 6,
        opacity: 0.5 
    },
    btnUpComment:{
        width:126,height:32,
        display:'flex',alignItems:'center',justifyContent:'center'
        , backgroundColor: '#949494', borderRadius: 4,
        marginRight: 6,
    },
    txtMaxFile: {
        borderRadius: 13,
        background: '#f99c4a24',
        textAlign: 'start',
        padding: 10,
        display: 'inline-block',
        marginTop: 10,
        overflowX: 'auto',
        width: '100%',
        position: 'relative',
    },
    imageClose: {
        position: 'absolute',
        top:5,right: 5,
        alignSelf:'flex-start',
        width: 16, height: 16,
        cursor: 'pointer'
    },
    fileErrorContainer: {
        display: 'flex',
        '& .MuiGrid-item': {
            maxWidth: 'max-content',
            width: 200,
        }
    },
    txtUpComment:{
        textAlign: 'center', color: '#FFFFFF',
        fontWeight: '400', fontSize: 14
    },txtUpCommentError:{
        marginTop: 5,
        color: '#007FFF',
        fontWeight: '400', fontSize: 14
    },
    boxComment:{
        marginTop: 15, backgroundColor: '#FBFBFB'
    },
    boxItemAttach:{
        marginTop: 30, width: '100%',
        display: 'flex', marginLeft: 10,alignItems: 'center',
    },
    boxContainerComment:{
        width: '100%',
        padding: '12px 0px 12px 12px',
        borderStyle:'solid',
        borderWidth:0, borderBottomWidth:1,borderColor:colors?.lightWhite,
    },
    txtUserComment:{
        fontSize: 12, fontWeight: 500,
        color:colors?.black
    },
    txtWriteDate:{
        paddingLeft: 6 , fontWeight: 400, fontSize:12, 
        color:colors?.black, opacity: 0.5
    },
    txtComment:{
        whiteSpace:'pre-wrap',
        fontSize:12,fontWeight:400,
        color:colors?.black
    },
    txtStatus:{
        marginTop: 2 , fontSize: 12, fontWeight: 400, 
        color:'#333333'
    },
    boxFileName: {
        display: 'flex',
        width: '100%',
        cursor: 'pointer',
        '& img': {
            width: 12,
        }
    },
    txtFileName:{
        marginRight: 6,
        marginLeft: 6, 
        color:'#75A7FB',
        textDecorationLine:'underline',
        fontSize:12,
        fontWeight: 400,
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
        overflow: 'hidden',
        height: 20
    },
    blockFile: {
        display: 'flex'
    },
    boxFileAttach:{ 
        display: 'flex',
        // marginLeft: 46,
        marginTop: 6,
        padding: '0px 14px'
    },
    btnAttach: {
        height: 20,
        display:'flex',alignItems:'center'
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 14,
        marginTop: 0,
    },
    iconFile:{
        width:'20px !important',
        height:20,
    }
}));