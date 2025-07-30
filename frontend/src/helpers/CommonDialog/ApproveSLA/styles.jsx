import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        width: 460
    },
    reAssignment: {
        width: 460
    },
    fieldsetCustom: {
        borderRadius: 20,
        width: '100%',
    },
    boxMargin: {
        marginBottom: 6,
        marginTop: 10,
    },
    inputField: {
        borderRadius: 20,
        height: 46,
        width: '100%',
        display: 'flex',
        alignContent: 'center',
        alignItems: 'center'
    },
    titleLegend: {
        fontSize: 14,
        fontWeight: 400,
        color: '#999999',
    },
    require: {
        backgroundColor: '#FFF0ED',
        borderRadius: 4,
        padding: '6px 6px 2px 8px',
        color: '#FF6650',
        fontSize: 10,
        fontWeight: 500,
        width: 56,
        height: 20,
        float: 'right'
    },
    contentInput: {
        '& input': {
            display: 'inline-block'
        }
    }
}));