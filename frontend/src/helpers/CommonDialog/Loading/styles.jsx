import { makeStyles} from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme)=>({
    root:{
    },
    container: {
        minWidth:300,
        maxWidth:400,
        display: 'flex',
        alignItems: 'flex-start',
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
    }
}));