import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    activeBoxStyle: {
        backgroundColor: '#cbf5cd',
        color: '#0eab38',
        height: 30,
        width: 80,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
    },
    unactiveBoxStyle: {
        backgroundColor: '#f5d2d0',
        color: '#e82f25',
        height: 36,
        width: 90,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
    },
}));
