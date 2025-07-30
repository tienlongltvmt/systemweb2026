import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    paper:{
        width:'100%',
        height:'100%',
        padding :0,
    },
    titleItem: {
        fontSize: 14,
        fontWeight: 400,
        color: '#333333',
        opacity: 0.5
    },
    contentItem: {
        fontWeight: 500,
        fontSize: 14,
        color: '#333333'
    },
    boxContainerCollapse:{
        padding: '16px 24px 30px 12px',
        borderWidth:0,
        borderTopWidth:1, borderColor:colors?.lightWhite,
        borderStyle:'solid'    
    },
    boxBudget:{
        backgroundColor:colors?.smokeWhite,
        borderWidth:0,
        marginTop: 20,padding:20 
    },
    boxTypeBudget:{
        borderWidth:0,
        borderTopWidth:1,borderColor:colors?.lightWhite,
        borderStyle:'solid',  marginTop: 20,padding:20 
    }

}));