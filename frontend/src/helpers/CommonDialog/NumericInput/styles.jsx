import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    container: {
        width: '100%',
    },
    blockInput: {
        width: '100%',
        height: 36,
        border: `1px solid ${colors.borderColorInput}`,
        borderRadius: 10,
        textAlign: 'justify',
        fontFamily: 'inherit',
        fontSize: 14,
        color: colors.colorText,
        outline: 'none',
        backgroundColor: 'white',
        paddingLeft: 10,
        '&:hover': {
            border: `1px solid ${colors.grayDivider}`,
            borderRadius: 4,
        },
        '&::placeholder': {
            color: colors?.colorPlaceHolder,
        },
    },
    blockInputError: {
        borderColor: colors.pink,
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderRadius: 10,
        backgroundColor: colors.white,
        minHeight: 36,
        fontSize: 14,
        '& .MuiInputBase-root': {
            minHeight: 32,
            color: 'inherit',
        },
    },
    blockInputDisable: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderColor: colors.borderGray,
        backgroundColor: colors.smokeWhite,
        borderRadius: 10,
        minHeight: 36,
        fontSize: 14,
        color: 'inherit',
        '& .MuiInputBase-root': {
            minHeight: 32,
            color: 'inherit',
        },
    },
    textErrorForm: {
        color: '#EE0000',
        fontSize: 12,
        marginTop: 8,
        fontWeight: 400,
        lineHeight: '150%',
        letterSpacing: 0,
    },
    required: {
        color: colors.redC1,
    },
    require: {
        backgroundColor: '#FFF0ED',
        borderRadius: 4,
        padding: '4px 8px 4px 8px',
        color: '#FF6650',
        fontSize: 10,
        fontWeight: 500,
        width: 56,
        height: 20,
        marginLeft: 16,
        marginBottom: 3,
    },
}));
