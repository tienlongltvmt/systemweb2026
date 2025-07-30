import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    container: {
        width: '100%',
        height:30,
    },
    barRow: {
        display: 'flex',
        height: 30,
        alignItems: 'center',
        justifyContent:'center'
    },
    barStyle: {
        width: '95%',
        height: 6, borderRadius: 4,
    },
    textPercentRight: {
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft:10
    },
   
}));
