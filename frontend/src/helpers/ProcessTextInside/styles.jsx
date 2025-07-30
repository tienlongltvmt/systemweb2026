import  { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    processContainer: {
        display:'flex',
        flexDirection: 'column',
        width: '100%'
    },
    ErrorBox:{
        backgroundColor:'#FF6650',
        width: 9,
        height: 4,
        marginLeft: 5
    },
    WarningBox:{
        backgroundColor:'#F8BD13',
        width: 9,
        height: 4,
        marginLeft: 5
    },
    SuccessBox:{
        backgroundColor:'#16C06F',
        width: 9,
        height: 4,
        marginLeft: 5
    },
    NormalBox:{
        backgroundColor:'#C4C4C4',
        width: 9,
        height: 4,
        marginLeft: 5,
    },
    boxColor:{
        display: 'flex',
        alignSelf: 'center',
        justifyContent:'center'
    },
    boxProcess: {
        display: 'flex',padding:'2px 0px 2px 0px'
    },
    textProcess:{
        marginLeft: 8,
        width: 100
    },
    numberProcess:{
        minWidth:20,
        marginLeft: 12,
    },
    iconLeft:{
        width:15,height:15
    }
}));