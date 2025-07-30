import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    blockNotice: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 32,
        width: 550,
        boxShadow: '0px 0px 10px rgba(0, 0, 0, 0.1)',
        backgroundColor: colors.white,
        borderRadius: 4
    },
    iconCustom: {
        width: 76,
        height: 76,
        marginBottom: 18
    },
    contentNotice: {
        color: '#333333',
        fontWeight: 400,
        marginBottom: 25
    },
    submit: {
        height: 50,
        backgroundColor: '#007FFF',
        color:'white',
        '&:hover': {
            backgroundColor: '#007FFF',
        },
        marginBottom: 10,
        width: 134
    }
}));