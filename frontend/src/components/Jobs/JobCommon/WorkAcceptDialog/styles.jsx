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
        marginTop: -7
    },
    titleLegend: {
        fontSize: 10,
        fontWeight: 400,
        color: '#999999',

    },
    boxMargin: {
        marginBottom: 10,
        marginTop: 10
    },
    content: {
        fontSize: 17,
        fontWeight: "100",
        color: colors?.black,
        marginBottom: 25,
        marginTop: 10,
      },
}));