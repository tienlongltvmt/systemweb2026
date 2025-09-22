/**
 * Created by Truongbx on 17/3/21.
 */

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
        height: 40,
        border: `1px solid ${colors.otherBorderC1}`,
        borderRadius: 10,
        textAlign: 'justify',
        fontFamily: 'inherit',
        fontSize: 14,
        color: colors.colorText,
        outline: 'none',
        backgroundColor: 'white',
        paddingLeft: 10,
        '&:focus-within': {
            border: `1px solid ${colors.otherBorderC2} !important`,
        },
        '&::placeholder': {
            color: '#7C8694 !important',
        },
        '&::-webkit-input-placeholder': {
            color: '#7C8694 !important',
        },
        '&::-moz-placeholder': {
            color: '#7C8694 !important',
        },
        '&:-ms-input-placeholder': {
            color: '#7C8694 !important',
        },
    },
    rootInputError: {
        width: '100%',
        height: 40,
        border: `1.5px solid ${colors.pink}`,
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
    },
    inputStyle: {
        width: '100%',
        height: 40,
        border: `1px solid ${colors.borderColorInput}`,
        borderRadius: 10,
        textAlign: 'justify',
        fontFamily: 'inherit',
        fontSize: 14,
        color: colors.colorText,
        outline: 'none',
        backgroundColor: `${colors.smokeWhite}`,
        paddingLeft: 10,
    },
    required: {
        color: theme.palette.error.main,
    },
    formControlStyle: {
        position: 'static',
        // '& .MuiFormControl-marginNormal': {
        //     marginTop: 0,
        //     marginBottom: 0,
        // },
    },

    titleVertical: {
        marginBottom: 6,
        fontWeight: 500,
        color: '#000000',
    },
    titleVerticalNotMargin: {
        fontWeight: 500,
        fontSize: '16px !important',
        color: '#151515',
    },
    require: {
        backgroundColor: '#FFF0ED',
        borderRadius: 4,
        padding: '4px 8px 4px 8px',
        color: '#FF6650',
        fontSize: 10,
        fontWeight: 500,
        width: 60,
        height: 20,
        marginLeft: 16,
        marginBottom: 3,
        display: 'block-inline',
    },
    titleField: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontWeight: 400,
        color: '#000000',
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
    },
}));
