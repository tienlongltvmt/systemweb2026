import {makeStyles} from '@material-ui/styles';
import {colors} from '@constants/colors';

export default makeStyles((theme)=>({
    container:{
        width:'100%', display:'flex', justifyContent:'center',
        alignItems:'center',padding:'25px 5px 0px 5px'
    },
    boxApproved:{
        width:504,
        backgroundColor:'#F5F5F5',
        padding:'18px 25px 28px 26px'
    },
    txtTitle:{
        fontSize:14,fontWeight:'700',color:colors?.black,
        paddingBottom:20
    },
    boxContent:{
        width:'100%',
        display:'flex',alignItems:'center',paddingBottom:16,
        flexWrap:'wrap'
    },
    boxText:{
        width:'100%',
        alignItems:'center',
        paddingBottom:16,
        flexWrap:'wrap'
    },
    txtNameField:{
        width:203, paddingRight:35,
        fontSize:14,fontWeight:'400',
        color:'#333333'
    },
    txtValue:{
        width:'45%',
        fontSize:14,
        fontWeight:'700',color:colors?.black,
        display:'flex',flexWrap:'wrap'
    },
    buttonRefuse:{
        width:98,height:32,marginRight:10,
        borderWidth:1,borderColor:colors?.lightYellow, borderStyle:'solid',
        borderRadius:5, backgroundColor:colors?.white,
        justifyContent:'center',alignItems:'center',
    },
    txtRefuse:{
        fontSize:14,fontWeight:'400', color:colors?.lightYellow
    },
    buttonConfirm:{
        width:98,height:32,
        borderRadius:5, backgroundColor:colors?.lightYellow,
        justifyContent:'center',alignItems:'center',
    },
    buttonDisable:{
        width:140,height:32,
        borderRadius:5, backgroundColor:'#999999',
        justifyContent:'center',alignItems:'center',
    },
    txtConfirm:{
        fontSize:14,fontWeight:'400', color:colors?.white
    },
    boxButtonActions:{
        width:'100%',
        display:'flex',justifyContent:'center',paddingTop:20
    },
}));