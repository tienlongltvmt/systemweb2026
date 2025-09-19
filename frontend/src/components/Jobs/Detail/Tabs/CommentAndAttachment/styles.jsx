import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import { FONT_CONST } from '@constants/fontSize';

export default makeStyles((theme) => ({
    contentInput:{
        width:'100%',
        height:'100%'
    },
    tabStyles:{
        width: '100%',
    },
    TabsStyles:{
        backgroundColor: 'FBFBFB',
        height: 39,
        width: 'auto',
        padding: 0,
        color: 'black',
        marginBottom:'0 !important',
        borderBottom: '1px solid #DCDCDC',
        '& .MuiTabs-indicator':{
            height: 2,
            backgroundColor: '#007FFF',
        },
        '& .MuiTab-textColorInherit.Mui-selected':{
            color:'#007FFF',
            background:'#F9F1DA',
            borderBottom: '4px solid #007FFF',
        },
    },
    buttonTabStyles:{
        marginRight: 16,
        marginLeft:16,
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
        display:'flex',
        gap:12,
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
        width: 36,
        height: 36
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
        , borderRadius: 4,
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
        marginTop: 15,
        background: '#FFFFFF',
        border: '1px solid #C3C3C3',
        borderRadius: 10,

    },
    boxItemAttach:{
        marginTop: 30, width: '100%',
        display: 'flex', marginLeft: 10,alignItems: 'center',
    },
    boxContainerComment:{
        width: '100%',
        padding: '12px',
    },
    txtUserComment:{
        fontSize: 14, fontWeight: 700,
        lineHeight:'20px',
        color:colors?.black
    },
    txtWriteDate:{
        paddingLeft: 6 , fontWeight: 400, fontSize:12, 
        color:colors?.black, opacity: 0.5
    },
    txtComment:{
        color:colors?.black,
        '& ul':{
            margin:'0 !important',
        },
        '& li':{
            fontSize:14,
            fontWeight:400,
        },
        '& span':{
            fontSize:'unset !important'
        }
    },
    txtStatus:{
        marginTop: 2 , fontSize: 12, fontWeight: 400, 
        color:'#333333'
    },
    boxFileName: {
        display: 'flex',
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
    boxDetail:{
        width:'100%',
        display:'flex',
        alignItems:'center',
        gap:4,
    },
    uploadFileImage:{
        height: 16,
        width: 16,
    },
    textFile:{
        color: '#1954C5',
        cursor:'pointer',
        fontSize:12,
        lineHeight:'14px',
        fontWeight:500,
        
    },
    boxItemComment:{
        padding: '8px 16px',
        gap: 4,
        background:' #FFFFFF',
        boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        borderRadius: 10,
        width:'100%',
        overflow: 'hidden',
    },
    divReply:{
        display: 'flex',
        gap:12,
        marginTop: 8,
        marginLeft:48,        
    },
    reply:{
        fontWeight: 500,
        fontSize: 12,
        lineHeight: '14px',
        color: '#505050',
        cursor: 'pointer',
    },
    timeReply :{
        fontWeight: 400,
        fontSize: 12,
        lineHeight: '14px',
        color: '#7E7E7E',
    },
    richTextDiv:{
        wordBreak: 'break-word',
    },
    divTag:{
        display:'flex',
        justifyContent:'space-between'
    },
    titleComment:{
        color: '#343434',
        fontSize: 14,
        fontWeight: 400,
    },
    boxTag:{
        display:'flex',
        alignItems:'center',
        gap: 12
    },
    groupAvatarFollower:{
        display:'flex',
        alignItems:'center',
        position:'relative',
    },
    userFollower:{
        position:'relative',
        paddingTop:'5px'
    },
    avatarFollower:{
        border: '1px solid #FFFFFF',
        borderRadius:'50%',
    },
    userFollowerFisrt:{
        position:'relative',
        border: '1px solid black',
        borderRadius:'50%',
        width:36,
        height:36,
        background: 'white',
        bottom:0,
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        cursor:'pointer',
    },
    textCount:{
        fontWeight: '600',
        fontSize: '10px',
        lineHeight: '14px',
        color: 'black',
    },
    TextDropList:{
        fontStyle: 'normal;',
        fontWeight: '400',
        fontSize: '12px;',
        lineHeight: '14px;',
        color: '#F29D41'
    },
    boxShowTag:{
        display:'flex',
        justifyContent:'space-between'
    },
    groupFlexTitle:{
        display:'flex',
        gap:12,
        alignItems:'center',
    },
    progress: {
      background: 'linear-gradient(90deg, #006CC7 0%, #57B1FF 100%)',
      minHeight: 4,
      borderRadius: 9999,
      width: '100%',
    },
    iconFile: {
      padding: 10,
      background: '#F6F6F6',
      borderRadius: '50%',
    }
}));