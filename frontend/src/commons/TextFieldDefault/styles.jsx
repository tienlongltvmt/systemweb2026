import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    
    contentInput: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid #e3e3e3',
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        minHeight: 40,
        height: 40,
        color: 'inherit',
        fontSize: 14,
        fontFamily: 'Inter',
        '&:focus-within': {
            borderColor: '#80AFD7',
            boxShadow: 'none',
        },
        '& .MuiInputBase-root': {
            minHeight: 40,
            color: 'inherit',
            '& input': {
                '&::placeholder': {
                    fontSize: 14,
                    color: '#646464', fontStyle: 'normal'
                }
            }
        },
        
    },
    contentInputError: {
        borderColor: colors.redC1,
        width: '100%',
        padding: '0px 8px',
        border: '1px solid #D8D8D8',
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
        height: 40,
        minHeight: 40,
        fontSize: 14,
        '& .MuiInputBase-root': {
            minHeight: 40,
            color: 'inherit',
        }
    },
    contentInputDisable: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid #D8D8D8',
        backgroundColor: colors.smokeWhite,
        borderRadius: 8,
        height: 40,
        minHeight: 40,
        fontSize: 14,
        color: 'inherit',
        '& .MuiInputBase-root': {
            minHeight: 40,
            color: 'inherit',
        }
    },
    placeHolder: {
        color: '#646464', fontStyle: 'normal'
    },
    placeHolderDisable: {
        color: '#646464', fontStyle: 'normal'
    },
    titleVertical: {
        fontSize: 14,
        color: '#343434',
        fontWeight: 400
    },
    textErrorForm: {
        color: colors.redC1,
        fontSize: 12,
        marginTop: 0,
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
        color: '#343434'
    },
    title:{
        fontSize:14,fontWeight:'400'
    },
    contentInputTel:{
        '& input[type=number]': {
            '-moz-appearance': 'textfield'
        },
        '& input[type=number]::-webkit-outer-spin-button': {
            '-webkit-appearance': 'none',
            margin: 0
        },
        '& input[type=number]::-webkit-inner-spin-button': {
            '-webkit-appearance': 'none',
            margin: 0
        }
    }
}));