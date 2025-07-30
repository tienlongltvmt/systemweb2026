import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    rootHeader: {
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
    },
    headerTitle: {
        fontSize: '20px',
        fontWeight: 600,
        color: '#000000',
        lineHeight: '30px',
    },
}));
