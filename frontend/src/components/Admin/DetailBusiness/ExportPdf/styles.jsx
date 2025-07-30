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
    boxDownload:{
        background: "#007FFF",
        width: 112,
        height: 36,
        borderRadius: 4,
        padding:16,
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        cursor:'pointer',
    },
    txtDownload:{
        fontSize:14,
        color:"#fff",
        fontWeight:'400',
    }
}));