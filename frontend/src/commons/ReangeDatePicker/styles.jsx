import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    containerSelect:{
        width: '100%',
        height:40,
        border:`1px solid ${colors?.otherBorderC1}`,
        backgroundColor: 'white',
        borderRadius:8,
        fontSize:14,fontWeight:'400',
        color:colors?.black,
        padding:'1px 10px 0px 10px',
        cursor:'pointer',
        display:'flex',
        alignItems:'center',
        transition: 'border-color 0.2s ease',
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
                color: '#7C8694 !important', fontStyle: 'normal'
            },
            '&:focus': {
                outline: 'none',
            }
        }
    },
    containerSelectError:{
        borderColor: '#EE0000 !important'
    },
    textErrorForm:{
        color: '#EE0000',
        fontSize: 12,
        marginTop: 4,
        fontWeight: 400,
        lineHeight: '150%',
        letterSpacing: 0,
    },
    iconCalender:{
        position: 'absolute',
        right: 12,
        top: 8,
        cursor: 'pointer'
    }
}));