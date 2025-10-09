import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
    root: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        borderRadius: '6px',
        marginTop: 8,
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
        height: 36,
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '16px',
        lineHeight: '150%',
        padding: '12px 20px 12px 12px',
        fontWeight: 400,
        letterSpacing: '0px',
        boxShadow: 'unset',
    },
    gridGroup: {
        display: 'flex',
        flexDirection: 'column',
    },
    group: {
        gap: '12px',
        display: 'flex',
        marginTop: '10px',
        flexWrap: 'wrap',
    },
    '@media (max-width:750px)': {
        group: {
            flexDirection: 'column',
        },
    },
}));
