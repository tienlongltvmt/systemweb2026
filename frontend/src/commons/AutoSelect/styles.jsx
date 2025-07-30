import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    formControlStyle: {
        width: '100%'
    },
    selectField: {
        width: '100%',
        height: 38,
        backgroundColor: 'white',
        borderRadius: 10,
        borderWidth: 0,
        // focused color for input with variant='outlined'
        '&.MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
            border: '1px solid #D8D8D8'
        },
        // hover
        '&:hover .MuiOutlinedInput-notchedOutline': {
            border: '1px solid #D8D8D8 !important'
        },
        '& .MuiSelect-select:focus': {
            backgroundColor: 'transparent !important'
        },
        '& .MuiSelect-select': {
            fontSize: '0.875rem !important',
            fontFamily: 'Roboto !important',
            fontWeight: '400 !important',
        },
        '& .MuiAutocomplete-inputRoot .MuiAutocomplete-input': {
            height: 14,
            borderRadius: 12,
        },
        "& .Mui-disabled":{
            background:'#F5F5F5 !important',
            borderRadius: 12
        },
        "& .MuiOutlinedInput-notchedOutline":{
            border: "1px solid #D8D8D8;",
        }
    },
    required: {
        color: colors.pink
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
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
    },
}));
