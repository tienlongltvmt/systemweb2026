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
    urgencyBadge: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '6px 12px',
        borderRadius: 8,
    },
    // variant theo code
  urgency1: { background: '#E6F1FE', color: '#005FAF' },  // Thường
  urgency2: { background: '#FFEDED', color: '#EE0000' },  // Rất cao
  urgency3: { background: '#E0E0E0', color: '#3B4B5F' },  // Thấp
  urgency4: { background: '#FFF0E4', color: '#EE6300' },  // Cao
}));