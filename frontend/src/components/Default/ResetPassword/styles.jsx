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
    labelResetPassword: {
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
        padding: '32px 49px',
        width: 540,
    },
    blockFormResetForgot: {
        height: '100vh',
        display: 'flex',
        maxHeight: '100vh',
        height: '100vh',
        justifyContent:'center',
        alignItems:'center'
    },
    formLogin: {
        backgroundColor: colors.white,
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        width: '100%'
    },
    formInput: {
        marginTop: 12,
        width: '100%'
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
        fontWeight: 400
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