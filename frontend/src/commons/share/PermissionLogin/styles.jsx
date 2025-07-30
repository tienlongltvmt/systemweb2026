import { makeStyles} from '@material-ui/core/styles';
import {colors} from '@constants/colors';
export default makeStyles((theme)=>({
    notFoundContainer:{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection:'column',
        marginTop:100,
        textAlign:'center'
    },
    ButtonBack:{
        width: '253px',
        height: '40px',
        borderRadius:6,
        backgroundColor: '#007FFF',
        '&:hover':{
            backgroundColor: '#007FFF',
        }
    },
    txtGoBack:{
        color:colors?.white,
        fontSize:16,fontWeight:'bold',
    }
}));
