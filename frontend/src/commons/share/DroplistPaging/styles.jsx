import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    contentInput: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderColor: colors.otherBorderC1,
        backgroundColor: colors.white,
        borderRadius: 8,
        minHeight: 38,
        color: 'inherit',
        fontSize: 14,
        '& .MuiInputBase-root': {
            minHeight: 38,
            '& .MuiInputBase-input': {
                textOverflow: 'ellipsis',
                '&::placeholder': {
                    color: '#7C8694', 
                    fontStyle: 'normal',
                    opacity: '1'
                }
            }
        },
        display: 'flex',
        boxShadow: 'unset'
    },
    contentInputError: {
        borderColor: colors.pink,
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderRadius: 8,
        backgroundColor: colors.white,
        minHeight: 38,
        fontSize: 14,
        '& .MuiInputBase-root': {
            minHeight: 38,
            '& input::placeholder': {
                    color: '#7C8694', fontStyle: 'normal', opacity: '1'
            },
            '& .MuiInputBase-input': {
                textOverflow: 'ellipsis'
            }
        },
        display: 'flex',
        boxShadow: 'unset'
    },
    contentInputDisable: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderColor: colors.borderGray,
        backgroundColor: colors.smokeWhite,
        borderRadius: 8,
        minHeight: 38,
        fontSize: 14,
        color: 'inherit',
        '& .MuiInputBase-root': {
            minHeight: 32,
            '& input::placeholder': {
                    color: '#7C8694', fontStyle: 'normal', opacity: '1'
            },
            '& .MuiInputBase-input': {
                textOverflow: 'ellipsis'
            }
        },
        display: 'flex',
        boxShadow: 'unset'
    },
    root: {
        backgroundColor: 'white',
        border: '1px solid #CCCCCC',
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        zIndex: 999,
        height: 300,
        width: '100%',
        overflowY: 'auto',
        position: 'absolute',
        top: 57,
        cursor: 'pointer',
        
    },
    item: {
        '&:hover': {
            backgroundColor: '#ECECEC !important',
        },
    },
    paging: {
        width: '100%',
        border: '1px solid #CCCCCC',
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
        backgroundColor: 'white',
        zIndex: 999,
        position: 'absolute',
        top: 357
    },
    nodata: {
        width: '100%',
        overflowY: 'auto',
        position: 'absolute',
        top: 57,
        backgroundColor: 'white',
        border: '1px solid #CCCCCC',
        borderRadius: 10,
        zIndex: 999,
        padding: '5px 10px',
        color: colors.borderGray
    },
    formControl: {
        '& .MuiOutlinedInput-root': {
            marginTop: 0,
            marginBottom: 0,
            borderRadius: 20,
            height:40,
            backgroundColor:'#FFFFFF'
        },
        '& .select__single-value--is-disabled':{
            color: "#000",
        },
        width: '100%',
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
    },
    menu: {
        height: 300,
        overflowX: 'hidden',
        overflowY: 'auto',
    },
    title:{
        color: '#151515',
        fontWeight: 500,
    },
    titleVertical: {
        color: colors?.colorPlaceHolder, fontStyle: 'italic'
    },
    required: {
        color: colors.pink
    },
    formControlStyle: {
        width: '100%',
        
    },
    formControlDisable: {
        "& .select__indicator":{
            display:'none'
        }
    },
    levelOne: {
        fontWeight: 600,
        padding: 5,
        borderRadius: 5
    },
    levelTwo: {
        fontStyle: 'italic',
        padding: 5,
        borderRadius: 5
    },
    treeItem: {
        padding: '2px 2px 2px 0',
        borderRadius: 5
    }
}));
