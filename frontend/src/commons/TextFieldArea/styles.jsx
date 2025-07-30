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
        maxWidth: '80vw',
        width: '100%',
        padding: '2px 8px',
        border: '1px solid #D8D8D8',
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        fontSize: 14,
        fontFamily: 'Roboto',
        '& textarea:forcus': {
            minHeight: 38,
            color: 'inherit',
            fontFamily: 'Roboto',
        }
    },
    
    contentInputError: {
        minWidth: 450,
        maxWidth: '80vw',
        width: '100%',
        padding: '2px 8px',
        border: '1px solid #F64E60',
        backgroundColor: '#FFFFFF',
        borderRadius: 10,
        fontSize: 14,
        fontFamily: 'Roboto',
        '& textarea:forcus': {
            color: 'inherit',
            fontFamily: 'Roboto',
        }
    },
    contentInputDisable: {
        minWidth: 450,
        maxWidth: '80vw',
        width: '100%',
        padding: '2px 8px',
        border: '1px solid #D8D8D8',
        backgroundColor: '#f5f5f5',
        borderRadius: 10,
        fontSize: 14,
        fontFamily: 'Roboto',
        '& textarea:forcus': {
            color: 'inherit',
            ffontFamily: 'Roboto',
        }
    },
    placeHolder: {
        color: '#646464', fontStyle: 'normal'
    },
    placeHolderDisable: {
        color: '#646464', fontStyle: 'normal'
    },
    titleVertical: {
        marginBottom: 6,
        fontWeight: 400,
        color: '#343434'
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
    }
}));