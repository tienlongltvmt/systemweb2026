import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles(theme => ({
    container: {
        display: 'grid',
        gridTemplateColumns:'repeat(5, 1fr)',
        [theme.breakpoints.down('1300')]: {
            gridTemplateColumns: 'repeat(3, 1fr)',
        },
        [theme.breakpoints.down('1024')]: {
            gridTemplateColumns: 'repeat(2, 1fr)',
        },
        [theme.breakpoints.down('768')]: {
            gridTemplateColumns: '1fr',
        },
        gap: 12,
    },
    listItem: {
        padding: '16px 12px !important',
        borderRadius: 6,
        width: '250px',
        '& .MuiTypography-root': {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            width: '100%',
            whiteSpace: 'nowrap',
        }
    },
    selectedRow: {
        background: '#F8EDE3 !important'
    },
    buttonGroup: {
        display: 'flex',
        gap: 12,
        alignItems: 'end',
        justifyContent: 'flex-start',
        position: 'relative',
    },
    boxFilterSearchNumber: {
        position: 'absolute',
        top: 0,
        left: 28,
        backgroundColor: colors.redC1,
        color: colors.white,
        width: 20,
        height: 20,
        borderRadius: '50%',
        textAlign: 'center',
        zIndex: 5,
    },
    boxButtonFilter: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: 12,
        marginTop: 8,
    },
    textSearchButton: {
        margin: 0,
        fontSize: 14,
        fontWeight: 500,
    },
}));