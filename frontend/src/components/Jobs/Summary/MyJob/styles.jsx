const generateClamp = (value) => {
    const min = value * 0.5;
    const mid = `calc(100vw * ${value} / 1920)`;
    const max = value;
    return `clamp(${min}px, ${mid}, ${max}px)`;
};
import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    container: {
        flexWrap: 'wrap',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    boxScore: {
        paddingLeft: generateClamp(24),
    },
    PieChart: {

    },
    '@media (max-width:750px)': {
        boxScore: {
            paddingLeft: 0,
        },
        BoxState:{
            flexDirection:'column',
        },
        boxStarted:{
            flexDirection:'column'
        }
    },
    gridContainer:{
        marginBottom: 24
    },
    gridItem: {
        backgroundColor: '#FFFFFF',
        borderRadius: generateClamp(20),
        padding: generateClamp(20),
        height: 476,
    },
    textButton: {
        margin: 0,
        fontSize: generateClamp(14),
        fontWeight: 500,
    },
}));
