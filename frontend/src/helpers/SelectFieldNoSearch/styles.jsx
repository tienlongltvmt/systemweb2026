import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    containerSelect: {
        borderWidth: 1,
        borderColor: colors.borderGray,
        borderRadius: '0px',
        borderStyle:'solid'
    }
    ,
    formControlStyle: {
        '& .MuiFormControl-marginNormal': {
            marginTop: 0,
            marginBottom: 0,
        },
        minHeight: 35,
        width:'15%'
    },
    titleVertical: {
        marginBottom: 6,
        fontWeight: 500,
    },
    // placeHolder:{color:colors?.borderGray, fontStyle:'italic'},
    // placeHolderDisable:{color:colors?.borderGray, fontStyle:'italic'}
}));