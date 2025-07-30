import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

//button Actions
export default makeStyles((theme) => ({
    buttonContainer:{
        backgroundColor: '#D8D8D8;',
        height: 36,
        width: 150,
        outline: 'none',
        border: 'none',
        borderRadius: 10,
        padding:'10px 16px',
        '&:hover':{
            backgroundColor: '#D8D8D8;',
        },
        margin:'4px 0'
    },
    title:{
        fontWeight: 500,
        fontSize: 14,
        lineHeight: "20px",
        color:"#343434;"
    }
}));
