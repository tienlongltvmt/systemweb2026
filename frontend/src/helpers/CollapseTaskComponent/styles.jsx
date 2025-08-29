import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    groupButtonTitleRight: {
        padding: '8px 0px',
        textAlign: 'center',
        color: '#333333',
        fontWeight: 400,
        fontSize: 12,
        cursor: 'pointer',
    },
    arrowIcon: {
        animationName: 'collapse',
        animationIterationCount: 'infinite',
        animationTimingFunction: 'linear',
    },
    animatedItem: {
        animation: `$collapseShow 800ms ${theme.transitions.easing.easeInOut}`,
    },
    animatedItemExiting: {
        animation: `$collapseHidden 3000ms ${theme.transitions.easing.easeInOut}`,
    },
    '@keyframes collapseShow': {
        '0%': {
            transform: 'rotate(0deg)',
        },
        '100%': {
            transform: 'rotate(180deg)',
        },
    },
    '@keyframes collapseHidden': {
        '0%': {
            transform: 'rotate(0deg)',
        },
        '100%': {
            transform: 'rotate(180deg)',
        },
    },
}));
