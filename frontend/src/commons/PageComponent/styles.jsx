import { makeStyles, Theme } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    root: {
        width: '100%',
        // backgroundColor:'#e8e5e5',
        // paddingLeft:'10px',
        display: 'block',
        overflow: 'hidden',
        // paddingRight:'10px',
        height: '100vh',
    },
    margin: {
        paddingLeft: 10,
        paddingRight: 10,
    },
    headerTitle: {
        fontSize: '20px',
        fontWeight: 600,
        color: '#000000',
        lineHeight: '30px',
        width: '100%',
    },
    headerRight: {},
    containerPage: {
        width: '100%',
        backgroundColor: '#E5E5E5',
    },
    containerPageSumary: {
        width: '100%',
        backgroundColor: '#E5E5E5',
        overflow: 'auto',
    },
    componentPage: {
        width: '100%',
        backgroundColor: '#E5E5E5',
        borderRadius: 5,
    },
    paging: {
        display: 'flex',
        alignItems: 'center',
        width: '100%',
        backgroundColor: '##E5E5E5',
        margin: '8px 0 ',
    },
}));
