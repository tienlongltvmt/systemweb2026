import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    boxRightAction:{
        display:'flex',
        width:'100%'
    },
    iconFolder:{
        width:15,height:14,
    },
    titleButton:{
        fontSize: 14,
        fontWeight: '400',
        color:colors?.black,
        paddingRight:10
    },
    description:{
        marginTop: 4,
    },
    titleLeft:{
        padding:0,
        paddingLeft: 5,
        color: colors?.rareGray,
        fontWeight: 400,
        fontSize: 14,textAlign:'center'
    },
    boxProcessSecond:{
        width:'100%',
        backgroundColor: '#FFFFFF',
        display:'flex',
        flexDirection:'column',
        paddingTop: 15,
        paddingBottom: 15,
        marginTop:-20,
    },
    boxStatus:{
        justifyContent:'flex-end',
        alignItem:'center',
        display:"flex",
        maxWidth: "96px",

    },
    boxStatusWork:{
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
    container: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflowX: 'auto',
    },
    boxProcess:{
        backgroundColor:colors?.white,
        border: `1px solid ${colors?.borderGray}`,
        borderRadius: 5,
        display: 'flex',
        alignItems: 'center',
        marginBottom: 10,
        padding:'15px 20px 15px 20px',
        flexWrap: 'wrap',
        flexGrow: 1,
        width: '100%'
    },
    boxRightProcess: {
        width: '100%',
        display: 'flex',
        flexWrap: 'wrap',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingLeft: 30,
        alignContents: 'flex-end'
    },
    iconsTree: {
        width:15,height:15
    },
    txtTree:{
        paddingLeft:4,
        fontSize:14,fontWeight:'700'
    },
    boxTree:{
        width:58,height:27,
        borderRadius:5,display:'flex',
        alignItems:'center',justifyContent:'center',
        backgroundColor:colors?.lightWhite,
        paddingLeft:10, paddingRight:10
    },
    boxSpaceRow:{
        display:'flex', justifyContent:'space-between'
    },
    boxColumn:{
        display:'flex',flexDirection:'column'
    },
    boxAlignCenRow:{
        width:'100%' , display:'flex'
        ,alignItems:'center'
    },
    boxIconValue:{
        display:'flex',alignItems:'center',
        paddingLeft:'5%'
    },
    boxIconFirst:{
        display:'flex',alignItems:'center',
    },
    subTitle:{
        fontWeight:'400',
        fontSize: 16,
        color: colors?.black,
        paddingBottom:5,
        textOverflow:'ellipsis',
        overflow: 'hidden',
        whiteSpace:'nowrap',
        width:'90%',
        cursor:'pointer'
    },
    subTitleTooltips:{
        fontWeight:'400',
        fontSize: 16,
        color: colors?.black,
        paddingBottom:5,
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
    boxLoading:{
        width:'100%',display:'flex',
        alignItems:'center',justifyContent:'center',
        paddingTop:20
    },
    iconClock:{
        width: 14, height: 14,
    },
    avatarStyle:{
        width:20, height:20, borderRadius:'50%',
        marginRight:5
    },
    txtClock:{
        paddingLeft:4,
        fontSize:14,fontWeight:'400',
        color:colors?.rareGray
    },
    txtUsername:{
        fontSize:14,fontWeight:'400',
        color:colors?.black
    },
    iconArrow:{
        width:9, height:14,
        marginLeft:10,marginRight:10
    },
    iconNodata:{
        alignSelf:'center',
        width:84,height:75,marginTop:20 
    },
    flexCol:{
        display:'flex',justifyContent:'center',
        alignItems:'center' 
    },
    boxIcon:{
        display:'flex',
        justifyContent: 'center',
        alignItems: 'baseline',
    },
    rootButton:{
        marginBottom: "24px",
        display:'flex',
        gap:8,
        "& .MuiButton-root":{
            width:"162px !important",
            height:"36px !important",
            padding:" 8px 10px"
        }
    },
    root:{
        "& .MuiTreeItem-root":{
            marginBottom: "8px"
        }
    },
    ButtonHighLevel:{
        display:'flex',
        justifyContent:'center',
        alignItems:'center',
        height:36,
        width:112,
        border:'1px solid #4C8BFF',
        color:'#4C8BFF'
    }
}));