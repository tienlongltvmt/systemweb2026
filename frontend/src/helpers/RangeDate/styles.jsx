import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    blockSummary: {
        background: '#FFFFFF',
        borderRadius: 10,
        // boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.1)',
        border: '1px solid #E7E7E7',
        minWidth: 230,
    },
    headerRight: {
        display: 'flex',
        flexDirection: 'rows',
        float: 'right',
        lineHeight: 2.5
    },
    title: {
        color: colors.titleBlack,
        fontSize: 16,
        fontWeight: 500,
        lineHeight: 2.5
    },
}));