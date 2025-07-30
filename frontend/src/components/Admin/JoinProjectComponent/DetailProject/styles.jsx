import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    root:{
        padding :'0px 20px'
    },
    titleProject:{
        fontWeight:500,
        fontSize:18,
        color: '#26200C',
        marginBottom: 18
    },
    itemBoxLarge:{
        // width:'20%',
        backgroundColor:' #FFFFFF',
    },
    boxLarge:{
        display:'flex',
        width:'100%',
        // wordWrap:'break-word'
    },
    itemContentBoxLarge:{
        display:'flex',
        margin:' auto',
        padding:'16px 40px'
    },
    itemBoxLargeSecond:{
        backgroundColor:' #F5F5F5',
        // width:'20%',
    },
    BoxRightLarge:{
        marginLeft: 18
    },
    titleBoxLarge:{
        fontSize: 12 ,
        fontWeight: 400,
        color:'#999999'
    },
    contentBoxLarge:{
        marginTop: 3
    },
    titleProcessProject:{
        marginBottom: 15
    },
    boxProcess:{
        height: 138,
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        marginBottom:20,
        display:'flex'
    },
    boxRightProcess:{
        borderLeft: '1px solid #CCCCCC',
        width: 48,
        float:'right',
        cursor:'pointer'
    },
    imageArrowRight:{
        textAlign:'center',
        padding:'60px 0px'
    },
    listBoxProcess:{
        
    },
    iconLargeBox:{
        height: 40, 
        width: 40
    },
    FirstBox:{
        width: '100%',
        borderTop: '5px solid #F5F5F5',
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