import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    contentInput: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderColor: colors.borderGray,
        backgroundColor: colors.white,
        borderRadius: 10,
        minHeight: 36,
        color: 'inherit',
        fontSize: 14,
        '& .MuiInputBase-root': {
            minHeight: 36,
            color: 'inherit',
            '& input': {
                '&::placeholder': {
                    color: '#646464',
                    fontStyle: 'normal',
                    fontFamily: 'Inter',
                },
            },
        },
    },
    contentInputError: {
        borderColor: colors.pink,
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderRadius: 10,
        backgroundColor: colors.white,
        minHeight: 36,
        fontSize: 14,
        '& .MuiInputBase-root': {
            minHeight: 36,
            color: 'inherit',
        },
    },
    contentInputDisable: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid #D8D8D8',
        backgroundColor: colors.smokeWhite,
        borderRadius: 10,
        minHeight: 36,
        fontSize: 14,
        color: 'inherit',
        '& .MuiInputBase-root': {
            minHeight: 36,
            color: 'inherit',
        },
    },
    clearBorder: {
        border: 'none !important',
    },
    placeHolder: {
        color: '#646464',
        fontStyle: 'normal',
    },
    placeHolderDisable: {
        color: '#646464',
        fontStyle: 'normal',
    },
    titleVertical: {
        fontSize: 16,
        color: '#343434',
        fontWeight: 400,
    },
    textErrorForm: {
        color: '#EE0000',
        fontSize: 12,
        marginTop: 0,
        fontWeight: 500,
        lineHeight: '150%',
        letterSpacing: 0,
    },
    required: {
        color: colors.pink,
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
    titleField: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        justifyContent: 'space-between',
        fontWeight: 400,
        color: '#000000',
    },
    title: {
        fontSize: 14,
        fontWeight: '400',
    },
    contentInputTel: {
        '& input[type=number]': {
            '-moz-appearance': 'textfield',
        },
        '& input[type=number]::-webkit-outer-spin-button': {
            '-webkit-appearance': 'none',
            margin: 0,
        },
        '& input[type=number]::-webkit-inner-spin-button': {
            '-webkit-appearance': 'none',
            margin: 0,
        },
    },
}));
