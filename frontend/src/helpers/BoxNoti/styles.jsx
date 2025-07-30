import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    numberRate: {
        display: 'flex',
        flexDirection: 'rows',
        alignItems: 'baseline',
        float: 'right'
    },
    GrowthPercentage: {
        // border: '1px solid #2ED361',
        display: 'flex',
        flexDirection: 'rows',
        borderRadius: 4,
        height: 22,
        marginTop: 10,
        marginLeft: 4,
        padding: '2px 8px 2px 2px',
        '& img': {
            height: 10,
            width: 10,
            margin: 3,
        }
    },
    number: {
        color: colors.titleBlack,
        fontWeight: 500
    },
    percentage: {
        color: '#2ED361',
        fontSize: 14,
        fontWeight: 400
    },
    normalText: {
        color: colors.titleBlack,
        fontSize: 14,
        fontWeight: 400
    },
    GrowthPercentageDown: {
        border: '1px solid #FF0000',
        display: 'flex',
        flexDirection: 'rows',
        borderRadius: 4,
        height: 22,
        width: 52,
        marginTop: 10,
        marginLeft: 4,
        padding: 2,
        '& img': {
            height: 10,
            width: 10,
            margin: 3,
        }
    },
    percentageDown: {
        color: '#FF0000',
        fontSize: 14,
        fontWeight: 400
    },
}));