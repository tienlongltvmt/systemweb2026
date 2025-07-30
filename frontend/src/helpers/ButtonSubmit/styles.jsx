import { makeStyles } from '@material-ui/styles';
import {colors} from '@constants/colors';
export default makeStyles((theme) => ({
    buttonRight:{
        backgroundColor:'#007FFF',
        borderRadius: 5,
        width:165,
        marginLeft: 15,
        '&:hover':{
            backgroundColor: '#007FFF',
        }
    },
    titleButton:{
        textAlign:'center',
        padding:'10px 0px',
        color:'#FFFFFF',
        fontWeight: 500,
        fontSize: 14
    }
}));