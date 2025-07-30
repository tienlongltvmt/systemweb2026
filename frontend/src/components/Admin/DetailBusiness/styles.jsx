import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
    },
    containerHeader: {
        width:'100%',
        display:'flex',flexDirection:'column'
    },
    headerTitleContainer: {
        width:'100%',alignItems:'center' ,
        display:'flex',justifyContent:'space-between',
        paddingBottom:18,
    },
    headerTitle: {
        fontSize: 16, fontWeight: '400', color: colors?.dimBlack,
    },
    titleBtnSave: {
        fontSize:14,fontWeight:'400',
        color: colors?.blueActive,
        padding:0
    },
    headerSave: {
        width: 130, height: 32,
        borderWidth: 1, borderColor: colors?.blueActive, borderStyle: 'solid',
        borderRadius:5,backgroundColor:colors?.white
    },
    textExpanded:{
        fontSize: 12, fontWeight: '400', color: colors?.winterGray,
        overflow: 'hidden',
        display: 'block',
        height:'4em',
        textOverflow: 'ellipsis',padding: '0 0.5em',
        position: 'relative',
        '&:after': {
            content: '...',
            display:'inline-block',
            color: '#000',
            fontSize: '20px',
            position: 'relative',
            top: '-40px',
            left: '31px',
        }
    },
    BoxHeaderDetail:{
        width:'98%',backgroundColor:'white',padding: 20,borderRadius:5,margin: 10,
        boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.1)'
    },
    BoxBodyDetail:{
        width:'100%',
        display: 'flex',
        padding: 20,
        justifyContent: 'space-between'
    },
    BoxInformationBody:{
        width: '100%',
        backgroundColor: 'white',
        borderWidth:1,borderColor:colors?.lightWhite,
        borderStyle:'solid',
        padding: 20,
        borderRadius:5,
    },
    BoxInformationBodyNoBorder:{
        width: '100%',
        backgroundColor: 'white',
        padding: 20,
    },
    BoxReceiveBody:{
        width: '100%',
        backgroundColor: 'white',
        border:`1px solid ${colors?.lightWhite}`,
        borderRadius:5,
        padding: '15px 20px 15px 20px',
    },
    BoxBottomDetail:{
        width:'98%',backgroundColor:'white',padding: 40,borderRadius:5,
        boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.1)'
    },
    popperChat:{
        display:'flex',
        position:'absolute !important',
        flexDirection: 'row',
        top: 'initial !important',
        left: 'initial !important',
        bottom: 5,
        right: 20,
        alignItems: 'flex-end',
        overflow: 'hidden',
        transform: 'none !important'
    },
    containerListBubble:{ 
    display:'flex',flexDirection: 'column',
    justifyContent:'center'
    },
    divBubble:{
        width:50,height:50,marginBottom:10,
    },
    divCloseBubble:{
        width:15,height:15,
        marginLeft:37,marginBottom:-15,
    },
    iconCloseBubble:{ 
        width:15,height:15,zIndex:1,position: 'sticky', cursor:'pointer'
    },
    imgAvatar:{
        width:50, height:50,borderRadius:'50%',
        cursor:'pointer'
    },
    divCollapseBubble:{
        width:50, height:50, borderRadius:'50%',
        backgroundColor:'#C4C4C4', display:'flex',
        alignItems:'center',justifyContent:'center'
    },
    iconCollapseBubble:{width:15, height:15},

    boxLeft: {
        display:'flex',
        flexDirection:'column',
        width:'68%'
    },
    boxRight: {
        display:'flex',
        flexDirection:'column',
        width:'30.5%'
    },
    detailUser: {
        display:'flex',
        alignItems:'center',
        flexDirection:'column',
        justifyContent:'center'
    },
    // responsive
    '@media (max-width: 1115px)': {
        BoxBodyDetail:{
            width:'100%',
            display: 'inline',
        },
        boxLeft: {
            width:'100%'
        },
        boxRight: {
            width:'100%'
        },
        detailUser: {
            flexDirection:'row'
        }
    },
    boxStatus:{
        display:'flex',
        flexDirection:'column',
        gap:8,
        "&:nth-child(1)":{
            borderBottom: "1px solid #E7E7E7",
            marginBottom: 10,
            paddingBottom: 10,
        }
    },
    boxUserInfo:{
        display:"flex",
        alignItems:'center',
        width:'100%'
    },
    title:{
    minWidth:150,
    fontSize: 12,
    fontWeight: 400,
    },
    boxDetail:{
        width:"100%",
        display:"flex",
        alignItems:'center',
        gap:8,
        "& .MuiTypography-root":{
            fontSize: 14,
            fontWeight: 400,
            color: "rgb(0, 0, 0)"
        }
    }
    ,
    textDeadLine:{
        color:"#4A90E2 !important"
    }
}));