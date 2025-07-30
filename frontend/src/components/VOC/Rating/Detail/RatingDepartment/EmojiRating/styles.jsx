import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    rootEmoji: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
    },
    emoji: {
        width: 32,
    },
    valueRating: {
        display: 'flex',
        justifyContent: 'center',
        flex: 1,
        fontWeight: 700,
        color: '#343434',
    },
}));
