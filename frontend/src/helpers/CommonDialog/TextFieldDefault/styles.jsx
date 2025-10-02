import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    contentInput: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderColor: colors.otherBorderC1,
        backgroundColor: colors.white,
        borderRadius: 8,
        height: 40,
        minHeight: 40,
        maxHeight: 40,
        color: 'inherit',
        fontSize: 14,
        transition: 'border-color 0.2s ease',
        '&:focus-within': {
            borderColor: '#B3CFE7 !important',
        },
        '& .MuiInputBase-root': {
            height: 40,
            minHeight: 40,
            maxHeight: 40,
            '& input': {
                height: 40,
                minHeight: 40,
                maxHeight: 40,
                '&::placeholder': {
                    color: '#7C8694',
                    fontStyle: 'normal',
                    opacity: 1,
                },
                '&:focus': {
                    outline: 'none',
                },
            },
            '& textarea': {
                height: 'auto',
                minHeight: 40,
                '&::placeholder': {
                    color: '#7C8694',
                    fontStyle: 'normal',
                    fontFamily: 'Inter',
                    opacity: 1,
                },
                '&:focus': {
                    outline: 'none',
                },
            },
        },
        // Override for multiline textarea
        '&.multiline': {
            height: 'auto',
            maxHeight: 'none',
            '& .MuiInputBase-root': {
                height: 'auto',
                maxHeight: 'none',
            },
        },
    },
    contentInputError: {
        borderColor: `${colors.redC1} !important`,
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderRadius: 8,
        backgroundColor: colors.white,
        height: 40,
        minHeight: 40,
        maxHeight: 40,
        fontSize: 14,
        '&:focus-within': {
            borderColor: `${colors.redC1} !important`,
        },
        '& .MuiInputBase-root': {
            height: 40,
            minHeight: 40,
            maxHeight: 40,
            color: 'inherit',
        },
        // Override for multiline textarea
        '&.multiline': {
            height: 'auto',
            maxHeight: 'none',
            '& .MuiInputBase-root': {
                height: 'auto',
                maxHeight: 'none',
            },
        },
    },
    contentInputDisable: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid #D8D8D8',
        backgroundColor: colors.smokeWhite,
        borderRadius: 8,
        minHeight: 40,
        fontSize: 14,
        color: 'inherit',
        '& .MuiInputBase-root': {
            minHeight: 40,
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
