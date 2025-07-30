import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        minWidth: 'calc(10vw + 164px)',
        height: '100%',
        borderRadius: 20,
        padding: '5px 15px 5px 15px',
        '& .MuiPopover-paper': {
            marginTop: 10,
        },
      
    },
    iconNotificationStyles: {
        border: `1px solid ${colors.hoverColor}`,
        '&:hover': {
            background: colors.hoverColor,
        },
        '& .MuiIconButton-label': {
            width: 20,
            height: 20,
        },
    },
    iconChecked: {
        border: 'none',
        outline: 'none',
        background: colors.checkedColor,
        '&:hover': {
            background: colors.checkedColor,
        },
    },
    boxHeader: {
        padding: '18px',
        width: 320,
        position: 'relative',
        marginTop: '10px',
        '&::before': {
            backgroundColor: 'white',
            content: '""',
            display: 'block',
            position: 'absolute',
            width: 12,
            height: 12,
            top: -6,
            transform: 'rotate(45deg)',
            left: 'calc(50% - 6px)',
        },
    },
    titleGroup: {
        fontSize: 14,
        fontWeight: '600',
        lineHeight: '16px',
        color: '#000000',
        marginBottom: 12,
    },
    containerPopover: {
        height: 'auto',
        maxHeight: '90vh !important',
        borderRadius: 6,
        elevation: 2,
        overflowX: 'hidden',
        overflowY: 'hidden',
        marginTop: 10,
    },
    boxDetail: {
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: 8,
        alignItems: 'center',
        flexBasis: '33%',
    },
    iconStyle: {
        width: 18,
        height: 18,
        '&:hover': {
            color: 'white',
        },
    },
    boxApplication: {
        display: 'flex',
        gap: 54,
    },
    divIcon: {
        width: 36,
        height: 36,
        background: '#F5F5F5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        cursor: 'pointer',
    },
    textApplication: {
        fontWeight: 400,
        fontSize: 14,
        lineHeight: '17px',
        color: '#000000',
        textAlign: 'center',
    },
    checked: {
        background: '#007FFF',
    },
    containerSearch: {
        width: '100%',
        height: 36,
        backgroundColor: colors.smokeWhite,
        borderRadius: '30px',
        borderWidth: 0,
    },
    iconLeft: {
        width: 36,
        height: 36,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        '&:hover': {
            backgroundColor: '#F5F5F5',
        },
    },
    searchIcon: {
        width: 16,
        height: 16,
    },
    search: {
        display: 'flex',
        height: '36px !important',
        width: '100%',
        alignItems: 'center',
        fontSize: 14,
        fontWeight: '400',
    },
    icon: {
        color: colors.black,
    },
}));
