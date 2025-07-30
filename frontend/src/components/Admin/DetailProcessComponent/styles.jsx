import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    root:{
        padding :'0px 20px'
    },
    boxProcess:{
        height: 140,
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        marginBottom:20,
        display:'flex'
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
        justifyContent:'center'
    },
    imageArrowBottom:{
        textAlign:'center',
        padding:'60px 0px'
    },
    imageArrowBottomTitle:{
        textAlign:'center',
        padding:'64px 0px'
    },
    listBoxProcess:{
        marginLeft: 100,
    },
    boxItemProcess:{
        // height: 83,
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        marginBottom:20,
        display:'flex',
        width: '100%'
    },
    imageArrowRight:{
        textAlign:'center',
        // padding:'0px 18px',
        position:'absolute',
        top:'40%'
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
        top:'28%'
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
        // backgroundColor:'red',
        borderRadius: '5px 0px 0px 5px',
        height: '100%',
        display:'flex',
        paddingBottom: 10
    },

    listItem: {
        width: '50%'
    },
    '@media (max-width: 1700px)': {
        listItem: {
            width: '100%'
        },
    },
}));