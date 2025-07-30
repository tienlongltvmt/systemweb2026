import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    root:{
        
    },
    container: {
        minWidth: 400,
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        '& .MuiTimeline-root': {
            padding: 0
        }
    },
    contentTask: {
        display:'flex',
        flexDirection: 'row',
    },
    title: {
        marginLeft: 8,
        fontSize: 14,
        color: '#000000'
    },
    listWork: {
        width: '100%'
    },
    timeLineContent: {
        padding: 30
    },
    buttonRight:{
        backgroundColor:'#007FFF',
        borderRadius: 5,
        width:165,
        marginLeft: 15,
        '&:hover':{
            backgroundColor: '#007FFF',
        }
    },
    titleButton:{
        textAlign:'center',
        padding:'10px 0px',
        color:'#FFFFFF',
        fontWeight: 500,
        fontSize: 14
    }
}));