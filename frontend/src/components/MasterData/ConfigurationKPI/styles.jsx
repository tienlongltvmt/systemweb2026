import { makeStyles } from '@material-ui/styles';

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
      height:300,
    },
    gridContainer:{
        display: 'flex',
        gap: 12,
        padding: '16px 28px',
        '& .custom-title-style':{
            fontSize: 14,
            fontWeight: 500,
            color: '#151515'
        }
    },
    titleSelectField:{
        fontSize: 14,
        fontWeight: 500,
        color: '#151515'
    },
}));