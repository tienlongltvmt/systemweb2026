import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    containerSelect:{
        width: '100%',
        height:40,
        border:`1px solid ${colors?.otherBorderC1}`,
        backgroundColor: 'white',
        borderRadius:10,
        fontSize:14,
        fontWeight:'400',
        color:colors?.black,
        padding:'1px 60px 0px 16px',
        cursor:'pointer',
        display:'flex',
        alignItems:'center',
        borderWidth: '1px',
        boxShadow: 'none',
        outline: 0,
        '&:focus': {
            border: '1px solid #B3CFE7',
            outline: 'none',
        },
        '&:focus-within': {
            border: '1px solid #B3CFE7',
            outline: 'none',
        },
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