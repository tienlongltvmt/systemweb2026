import { colors } from '@constants/colors';
import { makeStyles, Theme } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    root: {
        width:'100%', 
        // backgroundColor:'#e8e5e5',
        // paddingLeft:'10px',
        display: 'block',
        overflow:'hidden',
        // paddingRight:'10px',
        height: '100vh'
    },
    title: {
        fontSize: 16,
        color:'red'
    },
    titleAction: {
        fontWeight: 600,
        fontSize: 16,
    },
    containerPage :{
        marginTop:  100,
        height:  window.innerHeight - 100,
        backgroundColor: colors.brandMainC1000,
        overflow:'auto',
    },
    containerPageAll: {
        marginTop:  100,
        height:  window.innerHeight - 100,
        backgroundColor: colors.brandMainC1000,
        overflow:'auto',     
        display:'relative',
        alignSelf: 'center',
    },
    componentPage:{
        backgroundColor:  colors.white,
        padding: 16,
        borderBottomLeftRadius: 24,
        minHeight: 'calc(100vh - 100px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
    },
    '@media (max-width: 1115px)': {
        componentPage: {
            paddingRight: 10
        }
    }
}));

