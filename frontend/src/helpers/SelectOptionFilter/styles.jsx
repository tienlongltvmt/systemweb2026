import  { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root:{
        borderRadius: 20,
    },
    listItem:{
        '&.MuiListItem-dense':{
            paddingTop: '0',
            paddingBottom: '0'
        }
    },
    buttonFilter: {
        width: 40,
        minWidth:40,
        height: 40,
        borderRadius:20,
        padding: 0,
        borderWidth:0
    },
    iconFilter: {
        width: 16, height: 16
    },
    
}));