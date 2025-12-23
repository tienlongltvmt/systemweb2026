import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    
    contentInput: {
        width: '100%',
        padding: '5px 8px',
        border: '1px solid #E3E3E3',
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        minHeight: 42,
        height: 42,
        fontSize: 14,
        '& .MuiInputBase-root': {
            // minHeight: 32,
            color: 'inherit',
            '& input': {
                height:'unset',
                '&::placeholder': {
                    color: '#7C8694 !important',
                    fontStyle: 'normal',
                    opacity: 1,
                },
                '&::-webkit-input-placeholder': {
                    color: '#7C8694 !important',
                    fontStyle: 'normal',
                    opacity: 1,
                },
                '&::-moz-placeholder': {
                    color: '#7C8694 !important',
                    fontStyle: 'normal',
                    opacity: 1,
                },
                '&:-ms-input-placeholder': {
                    color: '#7C8694 !important',
                    fontStyle: 'normal',
                    opacity: 1,
                }
            }
        },
        '&:focus-within': {
            borderColor: '#B3CFE7',
        },
    },
    contentInputError: {
        borderColor: colors.pink,
        width: '100%',
        padding: '0px 8px',
        border: '1px solid #D8D8D8',
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
        height: 42,
        minHeight: 42,
        fontSize: 14,
        '& .MuiInputBase-root': {
            minHeight: 37,
            color: 'inherit',
        }
    },
    contentInputDisable: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid #D8D8D8',
        backgroundColor: colors.smokeWhite,
        borderRadius: 10,
        height: 42,
        minHeight: 42,
        fontSize: 14,
        color: 'inherit',
        '& .MuiInputBase-root': {
            minHeight: 32,
            color: 'inherit',
        }
    },
    placeHolder: {
        color: '#7C8694',
    },
    placeHolderDisable: {
        color: '#7C8694',
    },
    titleVertical: {
        fontSize: 14,
        color: '#151515',
        fontWeight: 500
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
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
        color: '#343434'
    },
    title:{
        fontSize:14,fontWeight:'400'
    },
    iconLeft: {
        width: 36, height: 36,
        display: 'flex', justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 0,
        '&:hover': {
            backgroundColor: '#F5F5F5'
        },
    },
    searchIcon: {
        width: 16, height: 16,
    }
}));