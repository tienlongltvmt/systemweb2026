
import { fade, makeStyles ,Theme} from '@material-ui/core/styles';
import { colors } from '@constants/colors';
const drawerWidth = 250;
export default makeStyles((theme)=>({
    blockContainer: {
        display:'flex',
        justifyContent:'space-around',
        paddingTop: 20,
        paddingBottom:20
    },
    BoxLeft:{
        backgroundColor: 'transparent',
        display: 'block',
        flexDirection: 'column',
        justifyContent: 'center',
        width: '70%',
        // height: '100vh',
        marginTop: 20, 
        marginBottom: 20,
    },
    BoxRight: {
        height:'100%', 
        width: '325px'
    },
    boxBusinessPersonalLayout:{
        width: '100%',
        padding: 20,
        backgroundColor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 5,
        boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.1)'
    },
    boxBusinessDepartmentLayout:{
        width: '100%',
        marginTop: 20,
        padding: 20,
        backgroundColor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 5,
        boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.1)'
    },
    '@media (max-width: 1115px)': {
        blockContainer: {
            width: '100%',
            display: 'inherit',
        },
        BoxLeft: {
            width: '100%',
            padding: 20
        },
        BoxRight: {
            margin: 'auto',
            width: '425px'
        }
    },
}));