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
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 111,
        width: '100%'
    },

    container: {
        width: '100%',
    },
    boxMargin: {
        marginBottom: 20,
        marginTop: 10
    },
    contentInput: {
        width: '100%',
        marginTop: -10
    },
    inputField: {
        borderRadius: 20,
        height: 46,
        width: '100%',
        display: 'flex',
        alignContent: 'center',
        alignItems: 'center'
    },
    // field require
    titleField: {
        width: '100%',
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
    rootInput: {
        width: '100%',
        height: 40,
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        color: colors.colorText,
        backgroundColor: 'white',
        font: 'inherit',
        textAlign: 'left',
        paddingLeft:10
    },
    calender: {
        
    }
}));