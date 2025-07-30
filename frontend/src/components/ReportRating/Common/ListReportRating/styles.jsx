import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    root: {
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        marginTop: 20,
    },
    '@media(max-width:1100px)': {
        root: {
            flexWrap: 'wrap',
        },
    },
}));
