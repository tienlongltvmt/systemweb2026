import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    root: {
        flex: '1 1 25%',
        display: 'flex',
        height: '50px',
        background: '#FFFFFF',
        borderRadius: '10px',
    },
    count: {
        fontFamily: 'Roboto',
        fontWeight: 700,
        fontSize: 18,
        lineHeight: '18px',
        color: '#000000',
    },
    title: {
        fontFamily: 'Roboto',
        fontWeight: 500,
        fontSize: 14,
        lineHeight: '20px',
        color: '#000000',
    },
    '@media(max-width:1100px)': {
        root: {
            flex: '1 1 48%',
        },
    },
}));
