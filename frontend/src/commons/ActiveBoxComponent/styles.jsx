import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    activeBoxStyle: {
        backgroundColor: '#E0F5EB',
        color: '#00882D',
        display: 'inline-block',
        padding: '12px 6px',
        borderRadius: 8,
        fontSize: 14,
        fontWeight: 400,
        textAlign: 'center',
        minWidth: '100px',
    },
    unactiveBoxStyle: {
        backgroundColor: '#FFEDED',
        color: '#EE0000',
        display: 'inline-block',
        padding: '12px 6px',
        borderRadius: 8,
        fontSize: 14,
        fontWeight: 400,
        textAlign: 'center',
        minWidth: '100px',
    },
}));
