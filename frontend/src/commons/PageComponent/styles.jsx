import { makeStyles, Theme } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    root: {
        width: '100%',
        backgroundColor: '#fff',
        paddingLeft:'25px',
        display: 'flex',
        flexDirection: 'column',
        paddingRight:'25px',
        height: '100vh',
    },
    headerTitle: {
        fontSize: '20px',
        fontWeight: 600,
        color: '#000',
        lineHeight: '30px',
        width: '100%',
    },
    containerPage: {
        width: '100%',
        paddingBottom: 0,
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
        padding: 16,
        borderBottomLeftRadius: 24,
        background: '#fff',
    },
}));
