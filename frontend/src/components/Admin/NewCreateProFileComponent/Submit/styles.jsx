import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
    root: {
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        borderRadius: '6px',
        marginTop: 8,
    },
    heading: {
        fontWeight: 500,
        fontSize: '18px',
        lineHeight: '21px',
        color: '#292D32',
        ...FONT_CONST,
    },
    listInfomation: {
        gap: '24px',
        display: 'flex',
        flexWrap: 'nowrap',
    },
    Button: {
        minWidth: 108,
        height: 36,
        background: '#F6F6F9',
        border: '1px solid #E9E9EC',
        borderRadius: '18px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
        lineHeight: '16px',
        padding: '10px 16px',
        color: '#000',
        boxShadow: 'unset',
        ...FONT_CONST,
        '& .MuiButton-label': {
            gap: 8,
        },
    },
    gridGroup: {
        display: 'flex',
        flexDirection: 'column',
    },
    group: {
        gap: '12px',
        display: 'flex',
    },
    '@media (max-width:750px)': {
        group: {
            flexDirection: 'column',
        },
    },
}));
