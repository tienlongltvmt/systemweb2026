import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    titleBox:{
        fontSize: 16,
        fontWeight: 500,
        color: colors?.black,
    },
    iconFile:{
        width: 11,
        height: 15
    },
    listAccount: {
        display:'flex',
        flexDirection:'column',
        width:'100%',
    },
    boxContainerItem:{
        width:'100%',display:'flex',
        flexDirection:'column',
        alginItems:'center',paddingTop:10,paddingBottom:10,
        cursor:'pointer',
        borderWidth:0,borderBottomWidth:1,borderColor:colors?.lightWhite,
        borderStyle:'solid',
        
    },
    boxAlignRowCenter:{
        display:'flex',alignItems:'center'
    },
    txtFileName:{
        paddingLeft:9,
        fontSize: 14, fontWeight: 400,
        color:colors?.black,
        '&:hover':{
            color:colors?.blue
        } },
    dotGray:{
        width:5,height:5,borderRadius:'50%',
        backgroundColor:colors?.cloudGray  
    },
    txtValue:{
        paddingLeft:5,
        fontSize:12,fontWeight:'400',
        color:colors?.cloudGray,
        float: 'right' 
    },
    divRight:{
        width:5,height:5,borderRadius:'50%',
        backgroundColor:colors?.cloudGray
    }
}));