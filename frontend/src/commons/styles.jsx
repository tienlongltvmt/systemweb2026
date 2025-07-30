import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    '.Toastify__toast-container': {
        background: '#FFFFFF !important'
    },
    toastSuccess: {
        color: '#1F7D23',
        paddingLeft: '32px',
        '& .Toastify__toast--default': {
            background: 'rgba(22, 192, 111, 0.1)',
        }
    },
    toastFail: {
        color: '#1F7D23',
        paddingLeft: '32px',
        '& .Toastify__toast--default': {
            background: 'rgba(22, 192, 111, 0.1)',
        }
    },
    toastWarning: {
        color: '#1F7D23',
        paddingLeft: '32px',
        '& .Toastify__toast--default': {
            background: 'rgba(22, 192, 111, 0.1)',
        }
    },
    toastImg: {
        position: 'absolute',
        left: '10px'
    },
    blackBackground: {
        background: '#000000',
    },
    growFontSize: {
        background: 'red',
    },
    fancyProgressBar: {
        background: 'blue',
    },
}));