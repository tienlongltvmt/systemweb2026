import { makeStyles } from '@material-ui/styles';

const generateClamp = (value) => {
    const min = value * 0.5;
    const mid = `calc(100vw * ${value} / 1920)`;
    const max = value;
    return `clamp(${min}px, ${mid}, ${max}px)`;
};

export default makeStyles((theme) => ({
    card: {
        background: '#fff',
        borderRadius: '20px',
        boxShadow: 'none',
        padding: theme.spacing(2),
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing(2),
    },
    title: {
        fontSize: generateClamp(18),
        fontWeight: 600,
        color: '#000000',
    },
    score: {
        display: 'flex',
        alignItems: 'center',
        fontWeight: 600,
        fontSize: generateClamp(28),
        color: '#000000',
    },
    list: {
        listStyle: 'none',
        padding: 0,
        margin: 0,
    },
    listItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: 14,
        marginBottom: 12,
        '&:last-child': {
            marginBottom: 0,
        },
    },
    listLeft: {
        display: 'flex',
        alignItems: 'center',
        '& span': {
            marginLeft: theme.spacing(0.5),
        },
    },
    valueItem:{
        color: '#000000',
        fontSize: generateClamp(16),
        fontWeight: 600,
    }
}));
