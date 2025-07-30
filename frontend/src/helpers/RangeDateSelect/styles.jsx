import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    containerSelect:{
        height:36,
        border:`1px solid ${colors?.borderGray}`,
        borderRadius:10,
        fontSize:14,fontWeight:'400',
        color:colors?.black,
        padding:'1px 10px 0px 10px',
        cursor:'pointer',
        display:'flex',
        alignItems:'center'
    },
    iconCalender:{
        width:15,
        height:15
    }
}));