import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    groupFlex:{
        display:'flex',
        alignItems:'center'
    },
    boxContainerItem:{
        width: '100%',
        borderWidth:0,borderBottomWidth:1,
        borderColor:colors?.lightWhite,borderStyle:'solid',
        paddingBottom:20,paddingTop:20 
    },
    boxUpon:{
        height:32,width:'100%',
        display:'flex',justifyContent:'space-between',
        alignItems:'center'
    },
    iconFile:{
        width:25,height:25
    },
    txtTitle:{
        marginLeft: 10, fontSize: 14, fontWeight: 400, 
        color: '#333333' 
    },
    boxRequire:{ marginLeft: 16, 
        backgroundColor: '#F7E8E5',
        borderRadius: 4 , height:20, width: 56,
        display:'flex',
        alignItems:'center',
        justifyContent:'center'
    },
    txtRequire:{
        fontSize:10, fontWeight: 500, color:'#FF6650'
    },
    txtResult:{ 
        marginLeft: 35,  color: colors?.black, 
        opacity: 0.5, fontSize: 14, fontWeight: 400 
    },
    boxWrap:{
        width:'100%',display:'flex',flexWrap:'wrap'
    },
    boxFileAttach:{
        marginTop: 5, display: 'flex',height:20,
        marginLeft: 35,alignItems:'center'
    },
    iconAttach:{
        width:15,height:15
    },
    txtFileName:{
        marginLeft: 8, color: colors?.blue, fontSize: 14, 
        fontWeight: 400, textDecorationLine: 'underline' ,
        cursor:'pointer'
    }
}));