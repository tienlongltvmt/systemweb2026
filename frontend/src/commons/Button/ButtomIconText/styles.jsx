import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

//button Actions
export default makeStyles((theme) => ({
    container: {
        width: 131,
        height: 36,
        borderRadius: '10px',
        paddingLeft: 30,
        paddingRight: 30,
        fontSize: 16,
        display: 'flex',
        justifyContent: 'space-between',
        backgroundColor: colors.borderGray,
        '&:hover': {
            opacity: 0.8,
        },
    },
    title: {
        fontFamily: 'Inter',
        fontSize: 14,
        color: '#343434',
        fontWeight: 500
    }
}));
