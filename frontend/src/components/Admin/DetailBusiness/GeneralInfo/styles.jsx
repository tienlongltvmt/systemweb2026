import {makeStyles} from '@material-ui/styles';
import {colors} from '@constants/colors';

export default makeStyles((theme)=>({
    container:{
        width:'100%',
        paddingBottom:20,
        paddingTop:14
    },
    txtRequestText:{
        width:'100%',
        flexWrap: 'wrap',
        fontSize:14,
        color:colors?.cloudGray,paddingTop:10,
        '& pre': {
            whiteSpace: 'break-spaces !important',
            fontFamily: 'Noto Sans,sans-serif',
        }
    },
    txtExtend:{
        fontSize:14,fontWeight:'400',
        color:colors?.blue,
        cursor:'pointer',
    },
    txtRequestName:{
        fontSize:24,fontWeight:'400',
        color:colors?.black
    },
    containerGrid:{
        display:'flex',
        justifyContent:'space-between',
        alignItems:'center' 
    },
    txtCode:{
        fontSize:14,fontWeight:'400',
        color:colors?.dimBlack
    }
})
);