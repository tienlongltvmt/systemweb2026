import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles(theme => ({
    buttonContainer: {
        display:'flex',
        alignItems: 'end',
        justifyContent: 'center',
        gap:16
    },
    textSearchButton: {
        margin: 0,
        fontSize: 14,
        fontWeight: 500,
    },
    dialogContainer:{

    },
    gridContainer:{
        display: 'flex',
        gap: 12,
        padding: '8px 28px',
        '& .custom-title-style':{
            fontSize: 14,
            fontWeight: 500,
            color: '#151515'
        },
        '& .custom-textfield-style':{
            minHeight: 40,
        },
    },
    paddingButton:{
        padding: '16px 24px 24px 24px',
    },
    overFlowVisible:{
        overflow: 'visible !important',
    },
}));