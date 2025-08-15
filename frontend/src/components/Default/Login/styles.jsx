import { makeStyles } from '@material-ui/core/styles';
import SZBackground from '@assets/images/backgroundImg.png';
import { colors } from '@constants/colors';
export default makeStyles((theme) => ({
    blockForm: {
        width: '100vh',
        height: '100vh',
        display: 'flex',
        justifyContent: 'space-between',
        flexDirection: 'column',
    },
    submit: {
        height: 48,
        width: 216,
        borderRadius: 50,
        backgroundColor: '#005FAF',
        color: 'white',
        '&:hover': {
            backgroundColor: '#005FAF',
        },
        paddingTop: 8,
        paddingBottom: 8,
        paddingRight: 28,
        paddingLeft: 28,
    },
    labelLogin: {
        color: colors.white,
        fontSize: 16,
        fontWeight: 600,
    },
    copyright: {
        fontWeight: 400,
        fontSize: 16,
        color: '#151515',
        width: 382,
        height: 24,
        marginBottom: 20,
        marginLeft: 312,
    },

    formLogin: {
        width: '526px',
        height: '352px',
        marginTop: '181px',
        marginLeft: '312px',
        display: 'flex',
        justifyContent: 'space-between',
        flexDirection: 'column',
    },
    formInput: {
        marginTop: 12,
    },
    styleLabelLogin: {
        marginTop: 25,
        fontSize: 16,
        fontWeight: 500,
        textAlign: 'left',
        color: colors.titleBlack,
        marginBottom: 7,
    },
    forgotPassword: {
        color: colors.titleBlack,
        marginTop: 25,
        fontSize: 14,
        fontStyle: 'italic',
        fontWeight: 400,
        textDecoration: 'none',
    },
    rememberMe: {
        marginTop: 10,
    },
    titleLogin: {
        fontWeight: 500,
        fontSize: 44,
        color: colors.white,
    },
}));
