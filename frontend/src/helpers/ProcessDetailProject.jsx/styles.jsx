import  { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    processContainer: {
        height: 136,
        backgroundColor: '#F5F5F5',
        display:'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative',
        width: '100%',
    },
    processInside:{
        height: 136,
        backgroundColor: '#F6F0DE',
        // display:'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        position:'absolute',
        top:0
        // marginTop:- 11,
        // opacity: 0.5
    },
    titleBox:{
        fontSize: 16,
        fontWeight: 500,
        color: '#000000',
        // marginBottom: 19,
        paddingTop: 18,
        paddingLeft: 20,
        // backgroundColor:'red'
    },
    boxContent:{
        padding:'18px 0px 20px 20px',
        width: '100%',
        // backgroundColor:'red'
    },
    listItem:{
        display:'flex',
        width:'100%',
        marginTop: 10,
        paddingLeft: 20,
        // backgroundColor:'red'
        // position:'absolute',
       
    },
    listItemSecond:{
        display:'flex',
        width:'100%',
        // position:'absolute',
        marginTop: 15,
        paddingLeft: 20
    },
    item:{
        width:'13%'
    },
    groupIcon:{
        display:'flex'
    },
    iconLeft:{
        height: 20
    },
    groupRight:{
        fontWeight: 400, 
        fontSize:14,
        marginLeft: 9
    },
    boxCustom:{
        position:'absolute',
        width:'100%',
        top: 0
    }
  
}));