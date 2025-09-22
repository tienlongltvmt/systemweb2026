import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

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
        justifyContent: 'center',
        gap:16
    },
    textSearchButton: {
        margin: 0,
        fontSize: 14,
        fontWeight: 500,
    },
    dialogContainer:{
      // height: 'auto',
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
    warning: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        width: '100%',
    },
    warningText: {
        fontWeight: 400,
        fontSize: 16,
        lineHeight: '150%',
        letterSpacing: 0,
        textAlign: 'center',
        color: colors.systemBlack,
        padding: '0 46px'
    },
    overFlowVisible:{
        overflow: 'visible !important',
    },
}));