import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    containerSelect:{
        height: 40,
        width: 311.75,
        border:`1px solid ${colors?.otherBorderC2}`,
        borderRadius:8,
        fontSize:14,
        fontWeight:'400',
        color:colors?.systemBlack,
        padding:'1px 10px 0px 10px',
        cursor:'pointer',
        display:'flex',
        alignItems:'center',
        lineHeight: '150%',
        '& input': {
          paddingLeft: 12,
          fontStyle: 'normal',
          '&::placeholder': {
              color: colors?.brandMainC600,
              fontStyle: 'normal'
            },
        }
    },
    iconCalender:{
        width:15,
        height:15
    },
}));