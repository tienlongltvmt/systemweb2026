import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    containerSelect:{
        width: '100%',
        height:38,
        border:`1px solid ${colors?.borderGray}`,
        backgroundColor: 'white',
        borderRadius:10,
        fontSize:14,fontWeight:'400',
        color:colors?.black,
        padding:'1px 10px 0px 10px',
        cursor:'pointer',
        display:'flex',
        alignItems:'center',
        '& input': {
            '&::placeholder': {
                color: '#7C8694 !important', fontStyle: 'normal', opacity: 1
            }
        }
    },
    iconCalender:{
        position: 'absolute',
        right: 10,
        top: 7,
        cursor: 'pointer',
        zIndex: 1
    }
}));