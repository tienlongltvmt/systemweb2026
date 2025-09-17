import {makeStyles} from '@material-ui/styles';
import {colors } from '@constants/colors';

export default makeStyles((theme)=>({
    container:{
        width:'100%',
    },
    containerActions:{
        width:'100%',
        display:'flex',
        justifyContent:'flex-start',
        alignItems:'center',
        flexWrap:'wrap'
    },
    containerTimeline: {
        width: '100%',
        display:'flex',flexDirection:'column',
        '& .MuiTimeline-root': {
            padding: 0
        }
    },
    containerTimelineContent: {
        padding: 30
    },
    listWork: {
        width: '100%'
    },
    timeLineContent: {
        width:'90%',
        padding: 30
    },
    containerItem:{
        width:'100%',
        borderWidth:1,
        borderColor:colors?.skyGray,
        borderStyle:'solid',borderRadius:5,
        padding:'14px 18px 14px 18px',
        marginTop:20,
        marginBottom:20,
        
    },
    title:{
        fontSize:14,fontWeight:'500',
        color:colors?.black,
        paddingLeft:10,
    },
    txtTitle:{
        fontSize:16,fontWeight:'400',
        color:colors?.black,
        paddingBottom:10
    },
    boxDepartment:{
        // display:'flex',alignItems: 'center',
        width:'100%'
    },
    txtDepartmentName:{
        fontSize:14,fontWeight:'700',color:'black' 
    },
    txtComment:{
        fontSize:14,fontWeight:'400',color:'black' 
    },
    buttonIcon:{
        width:148,height:32,
        backgroundColor:colors?.lightWhite,
        borderRadius:5,alignSelf:'center',
    },iconDownload:{
        width:16,height:16,marginRight:9
    },
    footer:{display:'flex',alignItems:'center'},
    groupBox:{
        display:'flex',gap:4,alignItems:'center',width: '36%',
        '&:last-child':{
        width:'28%'
        },
    },
    uploadFileImage:{
        height: 24,
        width: 24,
    },
    textFile:{
        color: 'rgb(74, 144, 226) !important',
        textDecoration:'underline',
        cursor:'pointer'
    },
    listFileModal:{
        display:'flex',
        flexDirection:'column',
        gap:8,
        width:'100%',

    },
    textFileModal:{
        fontFamily:'Noto Sans,sans-serif',
        fontSize: 14,
        lineHeigh: '16px',
        color: '#292D32'
    },
    textDescription: {
        fontFamily:'Noto Sans,sans-serif',
        fontSize: 12,
        lineHeight: '14px',
        color: '#828282'
    },
    iconFile:{
        width:28,
        height:28,
    },
    downloadFIle : {
        color: '#2772FF',
        fontWeight: '500',
        fontSize: 14,
        lineHeight: '20px',
        fontFamily:'Noto Sans,sans-serif'
    },
    list:{
        display:'flex',
        justifyContent:'space-between',
        width:'100%',
        paddingTop: 8,
        borderBottom: '1px dashed #E6E8EC',
        paddingBottom: 12
    },
    groupList:{
        display:'flex',
        alignItems:'center',
        gap:8,
        width: '80%'
    },
    deleteFile:{
        fontWeight: '500',
        fontSize: 14,
        lineHeight: '20px',
        color:' #EB5757',
        
    },
    divNameFile:{
        width:'100%',
        display: '-webkit-box',
        boxOrient: 'vertical',
        lineClamp: 1,
        wordBreak: 'break-all',
        overflow: 'hidden',
        textOverflow:'ellipsis',
    },
    actionFile:{
        display:'flex',
        alignItems:'center',
        gap:8,  
    }
}));