import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

const defaultButton = {
    width: '120px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontStyle: 'normal',
    fontWeight: 'normal',
    fontSize: '14px',
    lineHeight: '19px',
    borderRadius: '5px',
    color: '#FFFFFF',
    boxShadow: 'unset',
    outline: 'none',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'Noto Sans,sans-serif;',
};
export default makeStyles((theme) => ({
    rootDialogAction: {
        '& .MuiPaper-root': {
            maxWidth: '812px',
            borderRadius: 'unset',
            overflow: 'unset',
        },
        '& .MuiDialogContent-root': {
            padding: 30,
            width: '100%',
            maxHeight: window.innerHeight < 700 ? 400 : 550,
            overflowY: 'hidden',
        },
        '& .MuiDialogActions-root': {
            padding: '0 30px 30px 30px',
            gap: 8,
        },
        '& .MuiButton-contained:hover': {
            boxShadow: 'unset',
        },
    },
    rootNoti: {
        '& .MuiDialogTitle-root ': {
            display: 'none',
        },
        '& .MuiDialogActions-root': {
            justifyContent: 'center',
        },
    },
    title: {
        height: 60,
        background: '#F5F5F5',
        display: 'flex',
        alignItems: 'center',
        color: '#292D32',
        position: 'relative',

        fontStyle: 'normal',
        fontWeight: 500,
        fontSize: '18px',
        lineHeight: '21px',
        padding: '30px',
        ...FONT_CONST,
        '& .MuiTypography-root': {
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            '&:hover': {
                color: 'unset !important',
            },
        },
        '& .MuiTypography-h6': {
            fontSize: 20,
        },
    },
    iconClose: {
        position: 'absolute',
        zIndex: 1000,
        right: '30px',
        cursor: 'pointer',
    },
    buttonCancel: {
        ...defaultButton,
        background: '#D6D6D6',
    },
    buttonSave: {
        ...defaultButton,
        background: '#007FFF',
    },
    heading: {
        fontStyle: 'normal',
        fontWeight: 'normal',
        fontSize: '14px',
        lineHeight: '16px',
        color: '#292D32',
    },
    rootUpload: {
        maxHeight: '200px',
        overflowY: 'scroll',
    },
    reAssignment: {
        display: 'flex',
        marginBottom: 16,
    },
    warning: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 14,
        marginTop: 10,
    },
    contentNotScroll: {
        overflowY: 'hidden',
    },
    overFlowUnset: {
        overflow: 'unset',
    },
    '@media(max-width:950px)': {
        rootDialogAction: {
            '& .MuiDialogContent-root': {
                maxWidth: 600,
                overflow: 'auto',
            },
        },
    },
    '@media(max-width:600px)': {
        rootDialogAction: {
            '& .MuiDialogContent-root': {
                maxWidth: 400,
                overflow: 'auto',
            },
        },
    },
}));
