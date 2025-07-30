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
        width:'98%',
        margin: 10 ,
        display: 'flex',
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
        padding: 10,
    },
    BoxReceiveBody:{
        width: '100%',
        backgroundColor: 'white',
        border:`1px solid ${colors?.lightWhite}`,
        borderRadius:5,
        padding: '15px 20px 15px 20px',
    },
    BoxBottomDetail:{
        width:'98%',backgroundColor:'white',padding: 20,borderRadius:5,margin: 10,
        boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.1)'
    },
    popperChat:{
        display:'flex',
        position:'absolute !important',
        flexDirection: 'row',
        top: 'initial !important',
        left: 'initial !important',
        bottom: 10,
        right: 20,
        alignItems: 'flex-end',
        overflow: 'hidden',
        transform: 'none !important'
    }
}));