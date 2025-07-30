import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles({
    toolbar: {
        display: 'flex',
        alignItems: 'flex-start',
        flexDirection: 'column',
        height:'100vh',
        backgroundColor: 'white',
        overflow: 'auto',
        paddingLeft: 100,
        paddingRight:100,
        paddingTop:100,
        paddingBottom:130,
    },
    content: {
        marginTop:'100',
        flexGrow: 1,
        overflow: 'hidden',
        height: '100vh',
        width: '100vw'
    },
    buttonBottom: {
        position: 'fixed',
        bottom: 0,
        textAlign:'center',
        width: 'calc(100vw - 250px)',
        backgroundColor: '#fff',
        padding: 20,
        paddingLeft:100,
        paddingRight:100,
    },
    btnPrevious: {
        width:'95%',
        border:'1px solid #BDBDBD',
        paddingTop: 16,
        paddingBottom: 16,
        paddingRight:24,
        paddingLeft:24,
        justifyContent:'right',
        display: 'inline-grid',
        position:'relative',
        float:'left',
    },
    btnNext: {
        width:'95%',
        border:'1px solid #BDBDBD',
        paddingTop: 16,
        paddingRight:24,
        paddingLeft:24,
        paddingBottom: 16,
        justifyContent:'left',
        display: 'inline-grid',
        position:'relative',
        float:'right',
    },
    prevText:{
        textAlign:'right'
    },
    nextText: {
        textAlign: 'left'
    },
    txtTitle: {
        fontWeight:'bold',
        color:'#292D32',
        fontSize:20
    }
});
export default useStyles;
