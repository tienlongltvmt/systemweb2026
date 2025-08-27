import { makeStyles } from '@material-ui/styles';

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
    },
    overlayWrap: {
        position: 'absolute',
        top: '100%',
        left: 0,
        right: 0,
        zIndex: 5,
        width: '100%',
    },
    searchBox: {
        background: '#FFFFFF',
        borderRadius: 16,
        boxShadow: '0 12px 24px rgba(0,0,0,0.08)',
        padding: '24px 28px',
        marginBottom: 16,
        width: '100%',
    },
}));