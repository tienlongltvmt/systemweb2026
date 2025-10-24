import { makeStyles, Theme } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    root: {
        width: '100%',
        // backgroundColor: '#25364D',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'auto',
        height: '100%'
    },
    headerTitle: {
        fontSize: '20px',
        fontWeight: 600,
        color: '#000',
        lineHeight: '30px',
        width: '100%',
    },
    containerPage: {
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        paddingBottom: 0,
        paddingLeft:'25px',
        paddingRight:'25px',
        backgroundColor: '#fff',
        overflow:'visible',
        height: '100%'
    },
    componentPage: {
        width: '100%',
        borderRadius: 5,
    },
    paging: {
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        margin: '8px 0',
    },
    footerComponentPage: {
        padding: '16px 45px',
        borderBottomLeftRadius: 24,
        background: '#fff',
    },
}));
