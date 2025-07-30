import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    divCheckbox:{
        display:'flex',
        alignItems:'center',
        flex:1,
        justifyContent:'flex-end',
        gap:8,
        "& .MuiButtonBase-root ":{
            padding:0
        },
        "& .MuiIconButton-label":{
            "& input":{
                padding:0
            },
            "& svg":{
                width:20,
                height:20
            }
        }
    }
}));