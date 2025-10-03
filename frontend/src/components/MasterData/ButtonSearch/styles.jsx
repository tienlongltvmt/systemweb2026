import { makeStyles } from '@material-ui/styles';

//button Actions
export default makeStyles((theme) => ({
    buttonContainer:{
        backgroundColor: '#007FFF;',
        height: 36,
        width: 91,
        outline: 'none',
        border: 'none',
        borderRadius: 10,
        padding:'10px 16px',
        '&:hover':{
            backgroundColor: '#007FFF;',
            opacity: 0.8
        }
    },
    title:{
        fontWeight: 500,
        fontSize: 14,
        lineHeight: "20px",
        color:"#343434;"
    }
}));
