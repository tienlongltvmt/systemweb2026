import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        minWidth: 460
    },
    reAssignment: {
        minWidth: 460
    },
    fieldsetCustom: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 111,
        width: '100%'
    },

    titleLegend: {
        fontSize: 10,
        fontWeight: 400,
        color: '#999999',

    },
    boxMargin: {
        marginTop: 10
    },
    contentInput: {
        width: '100%',
        marginTop: -10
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
    }
}));