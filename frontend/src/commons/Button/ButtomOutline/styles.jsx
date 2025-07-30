import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

//button Actions
export default makeStyles((theme) => ({
    container: {
        width: 131,
        height: 36,
        borderRadius: '10px',
        fontSize: 16
    },
    title: {
        fontFamily: 'Roboto',
        fontSize: 14,
        color: '#343434',
        fontWeight: 500
    }
}));
