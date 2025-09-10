import { makeStyles } from '@material-ui/styles';

export default makeStyles(theme => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    buttonContainer: {
        display:'flex',
        alignItems: 'end',
        justifyContent: 'right',
        gap:16
    },
    textSearchButton: {
        margin: 0,
        fontSize: 14,
        fontWeight: 500,
    },
    gridContainer:{
        display: 'flex',
        gap: 12,
        padding: 16,
    },
}));