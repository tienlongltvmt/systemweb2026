import { makeStyles } from '@material-ui/styles';
import {colors} from '@constants/colors';
export default makeStyles((theme) => ({
    container: {
        width: 20,
        height: 20,
        borderRadius: '10px'
    },

    widthBtn: {
        position: 'relative',
        minWidth: 0,
        padding: 0
    },

    subElm: {
        position: 'absolute',
        top: '-3px',
        right: '-8px',
        zIndex: 1,
        width: '20px',
        height: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        backgroundColor: colors.redC1,
        fontSize: 12,
        fontWeight: 500,
        color: colors.white
    },

    styleIcon: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        borderRadius: '50%',
        background: '#f6f6f6'
    }
}));