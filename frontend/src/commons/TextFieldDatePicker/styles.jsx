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
        '& .rmdp-month-picker': {
            height: '150px !important',
        },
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
        height: 36,
        border: '1px solid #CCCCCC',
        borderRadius: 10,
        textAlign: 'justify',
        fontFamily: 'inherit',
        fontSize: 14,
        color: colors.colorText,
        outline: 'none',
        backgroundColor: 'white',
        paddingLeft: 8,
        '&:hover': {
            border: '1px solid #CCCCCC',
            borderRadius: 10,
        },
        '& .MuiInputBase-root': {
            '& input': {
                '&::placeholder': {
                    fontSize: 14,
                    color: '#BEBEBE', fontStyle: 'normal', fontFamily: 'Roboto'
                }
            }
        },
    },
    rootInputError: {
        width: '100%',
        height: 36,
        border: `1px solid ${colors.pink}`,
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
            borderRadius: 10,
        },
    },
    rootInputDisable: {
        width: '100%',
        height: 36,
        border: '1px solid #CCCCCC',
        borderRadius: 10,
        textAlign: 'justify',
        fontFamily: 'inherit',
        fontSize: 14,
        color: colors.colorText,
        outline: 'none',
        backgroundColor: colors.smokeWhite,
        paddingLeft: 8,
        '&:hover': {
            border: '1px solid #CCCCCC',
            borderRadius: 10,
        },
        '&::placeholder':{
            color: "#BEBEBE",
            fontStyle: "normal"
        }
    },
    inputStyle: {
        width: '100%',
        height: 40,
        border: `1px solid ${colors.borderColorInput}`,
        borderRadius: 5,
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
        fontSize: 14,
        color: '#343434',
        fontWeight: 400
    },
    require: {
        color: colors.pink
    },
    titleField: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontWeight: 400,
        color: '#343434'
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
    },
    iconCalender:{
        position: 'relative',
        right: 25,
        top: 10,
        width:15,
        height:15,
        cursor: 'pointer'
    }
}));
 