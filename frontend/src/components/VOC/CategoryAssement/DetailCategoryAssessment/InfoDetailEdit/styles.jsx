import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    requireText:{
        color: colors.pink,
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
    },
    titleField:{
        fontWeight: 500,
        fontSize: 14,
        lineHeight: "20px",
        color: "#292D32",

    },
}));
