import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
    root: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        borderRadius: '6px',
    },
    checkedCustom: {
        marginTop: '10px',
    },

    heading: {
        fontWeight: 500,
        fontSize: '18px',
        lineHeight: '21px',
        color: '#292D32',
        ...FONT_CONST,
    },
    title: {
        fontWeight: '500',
        fontSize: '16px',
        lineDeight: '150%',
        letterSpacing: '0px',
    },
    listInfomation: {
        gap: '24px',
        display: 'flex',
        flexWrap: 'nowrap',
    },
    Button: {
        minWidth: 107,
        height: 40,
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '16px',
        lineHeight: '150%',
        padding: '12px 20px 12px 12px',
        fontWeight: 400,
        letterSpacing: '0px',
        boxShadow: 'unset',
        '&:hover': {
            boxShadow: 'unset',
        },
    },
    ButtonActive: {
        background: '#ffffff',
        color: '#005FAF',
        border: '1px solid #005FAF',
        '&:hover': {
            border: '1px solid #005FAF',
            background: '#ffffff',
        },
    },
    ButtonInactive: {
        background: '#ffffff',
        border: '1px solid #E3E3E3',
        '&:hover': {
            border: '1px solid #005FAF',
            background: '#ffffff',
        },
    },
    gridGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: 10
    },
    group: {
        gap: '12px',
        display: 'flex',
        flexWrap: 'wrap',
    },
    '@media (max-width:750px)': {
        group: {
            flexDirection: 'column',
        },
    },
}));
