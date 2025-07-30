import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

//button Actions
export default makeStyles((theme) => ({
    container: {
        height: 36,
        borderRadius: '10px',
        fontSize: 16,
        width: 'fit-content',
    },
    title: {
        fontFamily: 'Roboto',
        fontSize: 14,
        color: '#343434',
        fontWeight: 500,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        display: '-webkit-box',
        '-webkit-line-clamp': 1,
        '-webkit-box-orient': 'vertical',
    },
}));
