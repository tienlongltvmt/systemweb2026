import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        display: 'flex',
        alignItems: 'center',
        paddingTop:5
    },
    imageClass: {
        width:15,height:15
    },
    titleClass: {
        fontSize: 14, fontWeight: '400',
        color: colors?.cloudGray,
        width: 90,
        padding:0,paddingLeft:9,
    },
    valueClass: {
        fontSize: 14, fontWeight: '400',
        padding: 0,
        color: colors?.dimBlack
    }
}));