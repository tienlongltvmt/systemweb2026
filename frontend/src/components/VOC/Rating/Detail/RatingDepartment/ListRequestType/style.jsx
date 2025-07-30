import { colors } from '@constants/colors';
import { makeStyles, withStyles } from '@material-ui/core/styles';

export const useStyles = makeStyles((theme) => ({
    boxSelectField:{
        width: '50%',
        display:'flex',
        gap:24,
    },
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