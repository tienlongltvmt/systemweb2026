import { makeStyles} from '@material-ui/core/styles';
import {colors} from '@constants/colors';
export default makeStyles((theme)=>({
    notFoundContainer:{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection:'column',
        width:'100%',
        height:'100%',
        background: '#fff'
    },
    ButtonBack:{
        borderRadius:50,
        backgroundColor: '#005FAF',
        padding: '7.5px 28px',
        '&:hover':{
            backgroundColor: '#007FFF',
        }
    },
    txtGoBack:{
        color:colors?.white,
        fontSize:14,
        fontWeight:500,
    }
}));
