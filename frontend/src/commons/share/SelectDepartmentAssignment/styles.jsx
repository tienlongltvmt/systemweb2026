import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
    divCheckbox:{
        display:'flex',
        alignItems:'center',
        flex:1,
        justifyContent:'flex-end',
        gap:8,
        color: '#000000',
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
