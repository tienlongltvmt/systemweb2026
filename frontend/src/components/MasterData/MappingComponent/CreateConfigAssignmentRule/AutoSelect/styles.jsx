import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    formControlStyle: {
        width: '100%'
    },
    selectField: {
        width: '100%',
        height: 40,
        backgroundColor: 'white',
        borderRadius: 8,
        borderWidth: 0,
        // default border
        '& .MuiOutlinedInput-notchedOutline': {
            border: '1px solid #e3e3e3',
            borderRadius: 8,
        },
        // keep border on hover (no color change)
        '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
            border: '1px solid #e3e3e3',
        },
        // focus
        '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
            border: `1px solid ${colors.otherBorderC2}`,
        },

        '& .MuiSelect-select:focus': {
            backgroundColor: 'transparent !important'
        },
        '& .MuiSelect-select': {
            fontSize: '0.875rem !important',
            fontFamily: 'Inter !important',
            fontWeight: '400 !important',
        },
        '& .MuiAutocomplete-inputRoot': {
            minHeight: 40,
            borderRadius: 8,
            padding: '0 0 0 16px',
        },
        '& .MuiAutocomplete-inputRoot .MuiAutocomplete-input': {
            height: 14,
        },
        // placeholder style
        '& .MuiInputBase-input::placeholder': {
            color: '#7C8694 !important',
            fontStyle: 'normal',
            opacity: 1,
        },
        '& input::placeholder': {
            color: '#7C8694 !important',
            fontStyle: 'normal',
            opacity: 1,
        },
        "& .Mui-disabled":{
            background:'#F5F5F5 !important',
            borderRadius: 8
        },
        // also lock hover when focused
        '& .MuiOutlinedInput-root.Mui-focused:hover .MuiOutlinedInput-notchedOutline': {
            border: `1px solid ${colors.otherBorderC2}`,
        },
    },
    required: {
        color: colors.redC1
    },
    formControlDisable: {
        '& .select__indicator': {
            display: 'none'
        }
    },
    title: {
        fontSize: 14,
        color: '#000000',
        fontWeight: 400
    },
    textErrorForm: {
        color: colors.redC1,
        fontSize: 12,
    },
}));
