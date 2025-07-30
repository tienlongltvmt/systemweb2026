import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    blockInput:{
        color:'black',
        '& .MuiAutocomplete-inputRoot[class*="MuiOutlinedInput-root"][class*="MuiOutlinedInput-marginDense"]' :{
            padding: 0,
        },
        '& .MuiInputBase-fullWidth' :{
            padding: 0,
            paddingLeft:10,
            '& .MuiInputBase-input' :{
                height: 40,
                '&:hover' : {
                    border : 'none',
                }
            },
            '& .MuiOutlinedInput-input' :{
                padding : 0,
            },
            '& .MuiAutocomplete-inputRoot': {
                backgroundColor:'red',
                padding : 0,
            }
        },
    },
    blockInputDisable: {
        '& .MuiAutocomplete-inputRoot[class*="MuiOutlinedInput-root"][class*="MuiOutlinedInput-marginDense"]' :{
            padding: 0,
        },
        '& .MuiInputBase-fullWidth' :{
            padding : 0,
            paddingLeft:10,
            '& .MuiInputBase-input' :{
                height: 40,
                '&:hover' : {
                    border : 'none',
                }
            },
            '& .MuiOutlinedInput-input' :{
                padding : 0
            },
            '& .MuiAutocomplete-inputRoot' : {
                padding : 0
            }
        },
        backgroundColor: colors?.gray,
        borderRadius: 4,
        border: `1px solid ${colors.mediumGray}`,
        height: '22 !important',
        // padding: '2px 0px 0px 8px',
    },
    autoCompleteStyle:{
        height: '30 !important',
        color:'black',
        '&:hover':{
            border : 'none'
        },
    },
    formControl: {
        '& .MuiOutlinedInput-root': {
            marginTop: 0,
            marginBottom: 0,
            borderRadius: 4,
            minHeight:40,
            height:'auto',
            backgroundColor:'#FFFFFF'
        },
        width: '100%',
    },
    selectField: {
        display: 'flex', 
        height:'auto',
        textAlign: 'center', justifyItems: 'center',
        borderRadius: 4, borderColor: colors?.mediumGray,
        '& .MuiSelect-select:focus': {
            backgroundColor: 'white',
        },
    },
    textInputStyle: {
        color: 'red',
        '& .MuiInputLabel-outlined': {
            fontSize: 14,
        },
        '& .MuiInputLabel-formControl': {
            top:-5,left:-3,
        }
    }
}));
