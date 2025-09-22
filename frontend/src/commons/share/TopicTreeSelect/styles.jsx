import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    contentInput: {
        width: '100%',
        padding: '0px 8px',
        paddingRight: 24,
        border: '1px solid',
        borderColor: colors.otherBorderC1, // default #E3E3E3
        backgroundColor: colors.white,
        borderRadius: 8,
        minHeight: 36,
        color: 'inherit',
        fontSize: 14,
        '&:focus-within': {
            borderColor: colors.otherBorderC2, // #B3CFE7 when input inside is focused
        },
        '& .MuiInputBase-root': {
            minHeight: 32,
            color: 'inherit',
            '& input': {
                '&::placeholder': {
                    color: colors.brandMainC600, // #7C8694
                    fontStyle: 'normal',
                },
            },
        },
    },
    contentInputError: {
        borderColor: colors.pink,
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderRadius: 10,
        backgroundColor: colors.white,
        minHeight: 36,
        fontSize: 14,
        '& .MuiInputBase-root': {
            minHeight: 32,
            color: 'inherit',
        },
    },
    contentInputDisable: {
        width: '100%',
        padding: '0px 8px',
        border: '1px solid',
        borderColor: colors.otherBorderC1, // default #E3E3E3
        backgroundColor: colors.smokeWhite,
        borderRadius: 10,
        minHeight: 36,
        fontSize: 14,
        color: 'inherit',
        '& .MuiInputBase-root': {
            minHeight: 32,
            color: 'inherit',
        },
    },
    root: {
        backgroundColor: 'white',
        border: '1px solid #CCCCCC',
        borderRadius: 10,
        zIndex: 999,
        '& .MuiTreeItem-label': {
            paddingTop: 10,
        },
        '& .MuiTreeItem-iconContainer': {
            width: 10,
        },
    },
    nodata: {
        backgroundColor: 'white',
        border: '1px solid #CCCCCC',
        borderRadius: 10,
        zIndex: 999,
        padding: '5px 10px',
        color: colors.borderGray,
    },
    formControl: {
        '& .MuiOutlinedInput-root': {
            marginTop: 0,
            marginBottom: 0,
            borderRadius: 20,
            height: 40,
            backgroundColor: '#FFFFFF',
        },
        '& .select__single-value--is-disabled': {
            color: '#000',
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
    title: {
        fontSize: 16,
        color: '#151515',
    },
    titleVertical: {
        color: colors?.colorPlaceHolder,
        fontStyle: 'italic',
    },
    required: {
        color: colors.pink,
    },
    formControlStyle: {
        width: '100%',
        position: 'relative',
    },
    formControlDisable: {
        '& .select__indicator': {
            display: 'none',
        },
        '& .MuiFormControl-root': {
            backgroundColor: '#F5F5F5',
            pointerEvents: 'none',
        },
    },
    levelOne: {
        fontWeight: 600,
        padding: 5,
        borderRadius: 5,
    },
    levelTwo: {
        fontStyle: 'italic',
        padding: 5,
        borderRadius: 5,
    },
    treeItem: {
        padding: '2px 2px 2px 0',
        borderRadius: 5,
    },
    itemDisable: {
        cursor: 'unset',
        // color: "#bebebe",
    },
    textSearch: {
        color: '#343434',
    },
}));
