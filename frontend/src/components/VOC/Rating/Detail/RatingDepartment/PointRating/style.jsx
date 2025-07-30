import { makeStyles, withStyles } from '@material-ui/core/styles';
import Slider from '@material-ui/core/Slider';

export const PrettoSlider = withStyles({
    root: {
        //   color: '#52af77',
        height: 12,
        padding:"8px 0 !important",
        "& .MuiSlider-thumb":{
            height: 16,
            width: 15,
            marginTop: -2,
            marginLeft: -12
        },
        "& .MuiSlider-mark:last-child":{
            top:13,
            backgroundColor: '#fff',
        },
        "& .MuiSlider-mark":{
            top:13,
        }
    },
    thumb: {
        height: 16,
        width: 16,
        backgroundColor: '#fff',
        marginTop: -12,
        marginLeft: -12,
        boxShadow: '0px -0.7px 0.45px rgba(52, 52, 52, 0.14), 0px 0.8px 2.5px rgba(52, 52, 52, 0.32)',
    },
    active: {},
    valueLabel: {
        left: 'calc(-50% + 4px)',
    },
    track: {
        height: 12,
        borderRadius: 4,
    },
    rail: {
        height: 12,
        borderRadius: 12,
        background: '#DCDCDC',
    },
})(Slider);

export const useStyles = makeStyles((theme) => ({
    root: {
        width: '100%',
    },
    pointHeader: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    title: {
        fontWeight: 500,
        fontSize: 14,
        lineHeight: '20px',
        color: '#292D32',
    },
    textItem:{
        fontWeight: 400,
        fontSize: 14,
        lineHeight: '20px',
        color: '#292D32',
        position:'relative',
        marginLeft:8,
        '&::before': {
            content: '"-"',
            position: 'absolute',
            zIndex: 10,
            width: 10,
            height: 2,
            left:'-8px'
        }
    },
    value: {
        fontWeight: 700,
        fontSize: 16,
        lineHeight: '24px',
        color: '#000000',
    },
    note:{
        fontWeight: 400,
        fontSize: 14,
        lineHeight: '20px',
        color: '#222222',
        height: 85,
        overflow: 'auto'
    },
    hotred:{
            '& .MuiSlider-track': {
                background: 'linear-gradient(90deg, #711500 0%, #E12A00 81.08%)',
            },
    },
    red: {
        '& .MuiSlider-track': {
            background: 'linear-gradient(90deg, #711500 0%, #E12A00 81.08%)',
        },
    },
    yellow: {
        '& .MuiSlider-track': {
            background: 'linear-gradient(90.02deg, #A96E2D 0%, #007FFF 99.99%)',
        },
    },
    green: {
        '& .MuiSlider-track': {
            background: '#3A845D',
        },
    },
    blue: {
        '& .MuiSlider-track': {
            background: '#3E85F7',
        },
    },
}));