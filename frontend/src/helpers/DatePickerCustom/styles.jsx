import { colors } from '@constants/colors';
import { makeStyles, Theme } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    container: {
        width: '100%',
        // marginBottom: 13,
        // '& div:nth-child(2)': {
        //     zIndex: '999 !important',
        // },
    },
    calender: {
        '& .rmdp-border-top': {
            borderTop: 'none !important',
            '& .rmdp-day-picker': {
                height: 245,
            },
            '& .rmdp-header': {
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
            },
        },
        
    },
    rootInput: {
        width: '100%',
        height: 30,
        border: `1.5px solid ${colors.borderColorInput}`,
        borderRadius: 5,
        textAlign: 'justify',
        fontFamily: 'SVN-Poppins',
        color: colors.colorText,
        outline: 'none',
        backgroundColor: 'white',
        paddingLeft: 10,
        '&:hover': {
            border: `1px solid ${colors.blue}`,
            borderRadius: 4,
        },
    },
    inputStyle: {
        width: '100%',
        height: 30,
        border: `1.5px solid ${colors.borderColorInput}`,
        backgroundColor: `${colors.gray}`,
        color: colors?.mediumGray,
        borderRadius: '5px',
        '&:hover': {
            border: `1px solid ${colors.borderColorInput}`,
            borderRadius: 4,
        },
    },
    required: {
        color: theme.palette.error.main,
    },
    formControlStyle: {
        position: 'static',
        '& .MuiFormControl-marginNormal': {
            marginTop: 0,
            marginBottom: 0,
        },
        minHeight: 77,
    },
    titleVertical: {
        marginBottom: 6,
        fontWeight: 500,
    },
}));
