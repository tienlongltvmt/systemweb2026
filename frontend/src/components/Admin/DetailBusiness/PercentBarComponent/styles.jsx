import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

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
        width: '100%',
        height: 40, borderRadius: 4,
    },
    textPercentRight: {
        position: 'absolute',
        right: '2%',
        display:'flex',
        fontSize: 10,
        fontWeight: 'bold',
    },
    txtInsidePercent: {
        fontSize: 12, fontWeight: '400', fontStyle: 'Regular',
    },
    txtPrevious:{
        fontSize:14,fontWeight:'400',
        color:colors?.black
    },
    txtState:{
        fontSize:14,fontWeight:'700',
        color:colors?.black
    },
    txtNextState:{
        fontSize:14,fontWeight:'400',
        color:colors?.dimBlack,opacity:0.5
    }
   
}));
