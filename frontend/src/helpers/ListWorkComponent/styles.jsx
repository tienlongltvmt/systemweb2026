import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        
    },
    boxProcess:{
        backgroundColor: 'rgba(255, 0, 0, 0.1)',
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        height: 82,
        display:'flex'
    },
    boxLeft:{
        marginTop: 15,
        marginLeft: 14,
        borderRadius: '50%',
        height: 52,
        width: 52,
        backgroundColor:'white',
        border: '1px solid #CCCCCC '
    },
    boxRight:{
        marginLeft: 13,
        paddingTop: 21,
        width:'100%'
    },
    iconFolder:{
        marginLeft: 11,
        marginTop: 11
    },
    title:{
        display:'flex'
    },
    buttonGroup:{
        display: 'flex',
        marginLeft: 11,
        backgroundColor:'#2ED361',
        borderRadius: 3,
        width: 75
    },
    contentButtonGroup:{
        display:'flex',
        paddingTop: 3,
        paddingLeft:6
       
    },
    subTitle:{
        fontWeight:400,
        fontSize: 14,
        color: '#000000',
      
    },
    titleButton:{
        fontSize: 10,
        fontWeight: 400,
        color:'#FFFFFF',
        marginTop: 3
    },
    iconTick:{
        marginLeft: 3
    },
    description:{
        marginTop: 4
    },
    itemDescription:{
        display:'flex',
    },
    titleLeft:{
        marginLeft: 9,
        color: '#999999',
        fontWeight: 400,
        fontSize: 14

    },
    colorPrimary: {
        backgroundColor: '#CECECE',
    },
    barColorPrimary: {
        backgroundColor: '#007FFF !important',
    },
    boxProcessSecond:{
        backgroundColor: '#FFFFFF',
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        height: 82,
        display:'flex',
        marginTop: 5
    },
    boxProcessThird:{
        backgroundColor: '#EDF4FC',
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        height: 82,
        display:'flex',
        marginTop: 5
    },
    boxProcessFour:{
        backgroundColor: '#FFF9E7',
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        height: 82,
        display:'flex',
        marginTop: 5
    },
  
    
}));