import { makeStyles } from '@material-ui/core/styles';
import SZBackground from '@assets/images/backgroundImg.png';
import { colors } from '@constants/colors';
export default makeStyles((theme) => ({
    submit: {
        marginTop: 26,
        height: 50,
        backgroundColor: '#007FFF',
        color:'white',
        '&:hover': {
            backgroundColor: '#007FFF',
        },
        marginBottom: 32
    },
    labelLogin: {
        color: colors.white,
        fontSize: 16,
    },
    copyright: {
        fontWeight: 400,
        fontSize: 14,
        color: '#999999',
        textAlign: 'center',
        marginBottom: 30
    },
    blockForm: {
        height: '100vh',
        display: 'flex',
        maxHeight: '100vh',
        height: '100vh',
        justifyContent:'center',
        alignItems:'center'
    },
    formLogin: {
        backgroundColor: colors.white,
        width:'100%',
        display: 'flex',
        alignItems: 'center',
        padding: 30,
        flexDirection: 'column',
        borderRadius: 5,
    },
    formInput: {
        marginTop: 12
    },
    styleLabelLogin: {
        marginTop: 25,
        fontSize: 16,
        fontWeight: 500,
        textAlign:'left',
        color: colors.titleBlack,
        marginBottom: 7
    },
    forgotPassword: {
        color: colors.titleBlack,
        marginTop: 25,
        fontSize: 14,
        fontStyle: 'italic',
        fontWeight: 400,
        textDecoration: 'none'
    },
    rememberMe: {
        marginTop: 10,
    },
    titleLogin: {
        marginTop:26,
        fontWeight:500,
        fontSize:24,
        color:colors.titleBlack
    },
}));