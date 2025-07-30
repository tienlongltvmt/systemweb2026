import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    rootMainReport: {
        padding: '20px 20px 20px 20px',
        display: 'flex',
        gap: 16,
        flexDirection: 'column',
        height: 'calc(100% - 45px)',
    },
    headerTitle: {
        fontSize: '20px',
        fontWeight: 600,
        color: '#000000',
        lineHeight: '30px',
    },
    paperColumn: {
        width: '100%',
        height: '100%',
        background: '#FFFFFF',
        border: '1px solid #F4F4F4',
        boxShadow:
            '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        borderRadius: 10,
        padding: 16,
        overflow: 'auto',
        overflowX: 'hidden',
        height: 'calc(100% - 200px)',
        // overflow:'hidden'
    },
}));
