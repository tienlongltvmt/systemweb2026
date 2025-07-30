import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors'; 

//collapse component
export default makeStyles((theme) => ({
    container: {
        display: 'flex',
        width:'100%',
        justifyContent:'space-between',
        minHeight: 32,
        marginBottom:10,
        paddingRight:10
    },
    collapseBtn: {
        display: 'flex', justifyContent:'space-between',
        alignItems:'center',
        height: 40, backgroundColor: colors?.white,
        borderRadius:5,
    },
    reAssignedBtn:{
        marginLeft: 15
    }
}));
