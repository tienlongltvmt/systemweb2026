import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
    rootDialogAction: {
        '& .MuiPaper-root': {
            maxWidth: '812px',
            borderRadius: 20,
            overflow: 'unset',
        },
        '& .MuiDialogContent-root': {
            padding: '30px 30px 16px 30px',
            width: '100%',
            maxHeight: window.innerHeight < 700 ? 400 : 550,
            // overflowY: 'unset',
            overflowY: 'auto',
        },
        '& .MuiDialogActions-root': {
            padding: '0 30px 16px 30px',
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
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        color: '#151515',
        position: 'relative',
        fontStyle: 'normal',
        fontWeight: 600,
        fontSize: '24px',
        lineHeight: '21px',
        padding: '50px 30px 10px 30px',
        borderRadius: 20,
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
            fontSize: 24,
        },
    },
    iconClose: {
        position: 'absolute',
        zIndex: 1000,
        right: '30px',
        cursor: 'pointer',
    },
    boxButtonAction: {
        display: 'flex',
        justifyContent: 'center',
        gap: 12,
        marginTop: 8,
    },
    textButton: {
        margin: 0,
        fontSize: 16,
        fontWeight: 500,
    },
    heading: {
        fontStyle: 'normal',
        fontWeight: 'normal',
        fontSize: '14px',
        lineHeight: '16px',
        color: '#292D32',
    },
    rootUpload: {
        maxHeight: '300px',
        overflowY: 'scroll',
        marginBottom: 12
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
    overFlowVisible: {
        overflowY: 'visible !important',
    },
    containerImportFile: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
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
    textAreaCustom: {
        '& .MuiTypography-root': {
            fontSize: 14,
            margin: 0,
        },
        '& textarea': {
            minWidth: 590,
        },
    }
}));
