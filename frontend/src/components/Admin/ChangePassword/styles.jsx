import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        padding: '0px 20px'
    },
    titlePage: {
        fontWeight: 500,
        fontSize: 18,
        color: '#26200C',
    },
    fieldsetCustom: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 35,
        width: 352,
        marginTop: -7
    },
    groupFlex:{
        display:'flex'
    },
    boxRight: {
        marginLeft: 60
    },
    contentPage: {
        padding: '45px 25px 0px 32px'
    },
    inputPassWord:{
        width: '100%',
        marginTop: -4,
    },
    boxLeft:{
        width: 147
    }
}));