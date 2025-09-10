import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    formContainer: {
       '& textarea:focus': {
            outline: 'none !important',
            border:'1px solid #CCCCCC',
            boxShadow: '0 0 1px #719ECE'
        },
    },
    contentInput: {
        minWidth: 450,
        width: '100%',
        padding: 8,
        border: '1px solid',
        borderColor: colors.borderGray,
        backgroundColor: colors.white,
        borderRadius: 5,
        color: colors.systemBlack,
        fontFamily: 'inherit',
        fontSize: 14,
        '& textarea:forcus': {
            minHeight: 38,
            color: 'inherit',
            fontFamily: 'inherit',
        }
    },
    
    contentInputError: {
        minWidth: 450,
        borderColor: colors.pink,
        width: '100%',
        padding: 8,
        border: '1px solid',
        borderRadius: 5,
        backgroundColor: colors.white,
        fontSize: 14,
        fontFamily: 'inherit',
        fontFamily: 'inherit',
        '& textarea:forcus': {
            color: 'inherit',
            fontFamily: 'inherit',
        }
    },
    contentInputDisable: {
        minWidth: 450,
        width: '100%',
        padding: 8,
        border: '1px solid',
        borderColor: colors.borderGray,
        backgroundColor: colors.smokeWhite,
        borderRadius: 5,
        fontSize: 14,
        color: 'inherit',
        fontFamily: 'inherit',
        '& textarea:forcus': {
            color: 'inherit',
            fontFamily: 'inherit',
        }
    },
    placeHolder: {
        color: colors?.colorPlaceHolder, fontStyle: 'italic'
    },
    placeHolderDisable: {
        color: colors?.mediumGray, fontStyle: 'italic'
    },
    titleVertical: {
        fontWeight: 500,
        fontSize: 16,
        lineHeight: '150%',
        letterSpacing: 0,
        color: colors.systemBlack,
        marginBottom: 12,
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
        color: '#000000'
    },
    title:{
        fontSize:14,fontWeight:'400'
    }
}));