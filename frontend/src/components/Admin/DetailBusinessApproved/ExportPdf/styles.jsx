import { makeStyles} from '@material-ui/styles';
import {colors} from '@constants/colors';

export default makeStyles((theme)=>({
    container:{
        width:'100%',display:'flex',
        justifyContent:'center'
    },
    buttonIcon:{
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        width:148,height:32,
        backgroundColor:colors?.lightWhite,
        borderRadius:5,alignSelf:'center',
        cursor:'pointer'
    },
    iconDownload:{
        width:16,height:16,marginRight:9
    },
    txtDownload:{
        fontSize:14,fontWeight:'400',
        color:colors?.black
    }
}));