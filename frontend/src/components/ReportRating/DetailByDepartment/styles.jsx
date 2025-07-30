import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    rootMainReport: {
        display: 'flex',
        gap: 20,
        flexDirection: 'column',
        height: 'calc(100% - 65px)',
    },
    contentReport: {
        padding: 20,
        overflow: 'auto',
        '& .MuiPagination-root': {
            marginTop: 8,
        },
    },
    headerTitle: {
        fontSize: '20px',
        fontWeight: 600,
        color: '#000000',
        lineHeight: '30px',
    },
    paperColumn: {
        width: '100%',
        background: '#FFFFFF',
        border: '1px solid #F4F4F4',
        boxShadow:
            '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        borderRadius: 10,
        padding: 20,
        overflow: 'hidden',
        marginTop: 20,
    },
    chartColumnRight: {
        background: '#FFFFFF',
        border: '1px solid #F4F4F4',
        boxShadow:
            '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        borderRadius: 10,
        padding: 20,
        overflow: 'hidden',
        marginTop: 20,
    },
    chartColumnLeft: {
        background: '#FFFFFF',
        border: '1px solid #F4F4F4',
        boxShadow:
            '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        borderRadius: 10,
        padding: 20,
        overflow: 'hidden',
        marginTop: 20,
    },
}));
