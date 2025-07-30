import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    root:{
        padding :'0px 20px'
    },
    boxProcess:{
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        marginBottom:20,
        display:'flex',
        width: '100%', 
        height: 83,
    },
    boxRightProcess:{
        borderLeft: '1px solid #CCCCCC',
        width: '48px',
        float:'right',
        // height: '100%',
        backgroundColor:'#FFFFFF',
        borderRadius: '0px 5px 5px 0px',
        cursor:'pointer',
        position:'relative',
        display:'flex',
        justifyContent:'center',
    },
    imageArrowBottom:{
        textAlign:'center',
        padding:'60px 0px'
    },
    listBoxProcess:{
        marginLeft: 100,
    },
    boxItemProcess:{
        // height: 83,
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        marginBottom:20,
        display:'flex'
    },
    boxTitleProcess:{
        // height: 83,
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        marginBottom:20,
        display:'flex',
    
        width:'100%'
    },
    imageArrowRight:{
        textAlign:'center',
        // padding:'0px 18px',
        position:'absolute',
        top:'40%'
    },
    imageArrowBottomTitle:{
        textAlign:'center',
        // padding:'0px 18px',
        position:'absolute',
        top:'45%'
    },
    iconRight:{
        filter: 'invert(16%) sepia(0%) saturate(3517%) hue-rotate(85deg) brightness(112%) contrast(95%)'
    },

    boxLeft:{
        marginLeft: 14,
        borderRadius: '50%',
        height: 52,
        width: 52,
        backgroundColor:'white',
        border: '1px solid #CCCCCC ',
        position:'absolute',
        top:'22%'
    },
    boxLeftContainer:{
        position:'relative',
        width: 76,
    },
    boxRight:{
        marginLeft: 13,
        paddingTop: 21,
        width:'100%'
    },
    iconFolder:{
        marginLeft: 11,
        marginTop: 11
    },
    title:{
        display:'flex'
    },
    buttonGroup:{
        display: 'flex',
        marginLeft: 11,
        backgroundColor:'#2ED361',
        borderRadius: 3,
        width: 75,
        height:17
    },
    contentButtonGroup:{
        display:'flex',
        paddingTop: 3,
        paddingLeft:6
     
    },
    subTitle:{
        fontWeight:400,
        fontSize: 14,
        color: '#000000'
    
    },
    titleButton:{
        fontSize: 10,
        fontWeight: 400,
        color:'#FFFFFF',
        marginTop: 0
    },
    iconTick:{
        marginLeft: 3,
        marginBottom: 3
    },
    description:{
        marginTop: 4
    },
    itemDescription:{
        display:'flex',
    },
    titleLeft:{
        marginLeft: 9,
        color: '#999999',
        fontWeight: 400,
        fontSize: 14

    },
    colorPrimary: {
        backgroundColor: '#CECECE',
    },
    barColorPrimary: {
        backgroundColor: '#007FFF !important',
    },
    boxProcessSecond:{
        backgroundColor: '#FFFFFF',
        borderRadius: '5px 0px 0px 5px',
        height: '100%',
        display:'flex',
        paddingBottom: 10
    },
    listItem: {
        width: '50%'
    },
    workBoxTitle: {
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 16,
        marginBottom: 20,
        border: '1px solid #E7E7E7',
        borderRadius: '5px',
        padding: '13px 0 13px 13px',
        alignItems: 'center'
    },
    txtUsername:{
        fontSize:14,
        fontWeight:700,
        color:colors?.black,
    },
    iconsTree: {
        width:15,
        height:15
    },
    txtTree:{
        paddingLeft:4,
        fontSize:14,fontWeight:'700'
    },
    boxTree:{
        height:27,
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 5,
        minWidth: 60,
        marginRight: 11
    },
    // header 
    contentProject: {
        marginTop: 20
    },
    FirstBox:{
        width: '100%',
        borderTop: '3px solid #F5F5F5',
        display: 'flex'
    },
    insideFirstBox:{
        width:'60%', 
        display:'flex',
        flexDirection:'column',
        borderRight:'5px solid #F5F5F5',
        padding: 5,
    },
    insideSecondBox:{
        width:'10%', 
        borderRight:'5px solid #F5F5F5',
        padding: 5,
    },
    insideThreeBox:{
        width:'60%', 
        borderRight:'5px solid #F5F5F5',
        padding: 5,
    },
    insideFourBox:{
        // borderRight:'5px solid #F5F5F5',
        // padding: 5,
        width:'20%',
        '& .MuiTab-root': {
            minWidth: 50
        }
    },
    titleInsideBox:{
        fontStyle: 'normal',
        fontWeight: 500,
        fontSize: '14px',
        lineHeight: '19px',
        color:'#999999'
    },
    titleSecondInsideBox:{
        fontStyle: 'normal',
        fontWeight: 500,
        fontSize: '14px',
        lineHeight: '19px',
        color:'#000000'
    },
    insideEndBox:{
        backgroundColor: '#F5F5F5',
        display:'flex',
        justifyContent:'space-between',
        padding: 10,    
    },
    iconTitle:{
        width: 54,
        // height: 27,
        borderRadius: 5,
        display:'flex',
        justifyContent:'center',
        alignItems:'center',
        border:'1px solid #CCCCCC',
        padding: 5,
    },
    textJoinProject:{
        marginLeft:5,
        fontWeight: 700,
    },
    iconTotal:{
        width: 54,
        // height: 27,
        borderRadius: 5,
        display:'flex',
        justifyContent:'center',
        alignItems:'center',
        border:'1px solid #CCCCCC',
        padding: 5,
        marginLeft: 10
    },
    BoxTextDone:{
        width: 163,
        // height: 27,
        borderRadius: '5px 0px 0px 5px',
        display:'flex',
        justifyContent:'center',
        alignItems:'center',
        border:'1px solid #CCCCCC',
        padding: 5,
    },
    BoxTextNotDone:{
        width: 163,
        // height: 27,
        borderRadius: '0px 5px 5px 0px',
        display:'flex',
        justifyContent:'center',
        alignItems:'center',
        borderLeft: 0,
        border:'1px solid #CCCCCC',
        padding: 5,
    },
    BoxTwo:{
        display:'flex'
    },
    BoxThree: {
        display:'flex'
    },
    BoxOne:{
        display:'flex',
        
    },
    textBoxImportant:{
        width: 163,
        // height: 27,
        display:'flex',
        justifyContent:'center',
        alignItems:'center',
        borderLeft: 0,
        borderRight:0,
        border:'1px solid #CCCCCC',
        padding: 5,
    },
    textBoxVeryImportant:{
        width: 163,
        // height: 27,
        display:'flex',
        justifyContent:'center',
        alignItems:'center',
        // borderLeft: 0,
        // borderRight:0,
        border:'1px solid #CCCCCC',
        padding: 5,
    },
    styleImg:{
        width: 33,
        height: 33,
        borderRadius: '50%'
    },
    styleTabs:{
        width: 50,
    },
    '@media (max-width: 1700px)': {
        listItem: {
            width: '100%'
        },
    },
    '@media (max-width: 1115px)': {
        FirstBox: {
            display: 'flex',
            flexWrap: 'wrap'
        },
        insideFirstBox:{
            width:'100%', 
        },
        insideSecondBox:{
            width:'50%', 
        },
        insideThreeBox:{
            width:'50%', 
        },
        insideFourBox:{
            width:'100%',
        },
        insideEndBox: {
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center'
        },
        BoxTwo: {
            marginLeft: 10
        },
        BoxThree: {
            marginTop: 10
        },
    },
    '@media (max-width: 836px)': {
        BoxTextDone:{
            width: 100,
        },
        textBoxImportant:{
            width: 100,
        },
        textBoxVeryImportant:{
            width: 120,
        },
        BoxTextNotDone:{
            width: 140,
        },
    }
}));