
import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    blockInput: {
        backgroundColor: 'transparent',
        borderRadius: 4,
        border: `1px solid ${colors.mediumGray}`,
        height: 50,
        padding: '2px 0px 0px 10px',
        '& input': {
            height: 35,
            '&:-webkit-autofill': {
                transition: 'background-color 5000s ease-in-out 0s',
            },
        },
        '& .MuiFormHelperText-contained': {
            marginLeft: 0,
        },
        '& .MuiOutlinedInput-inputMarginDense': {
            backgroundColor: colors.white,
        },
    },
    blockInputError: {
        backgroundColor: 'transparent',
        borderRadius: 4,
        border: `1px solid ${colors.red}`,
        height: 50,
        padding: '2px 0px 0px 8px',
    },

}));
