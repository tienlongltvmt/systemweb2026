import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

const defaultButton = {
    width: "120px",
    height: "32px",
    alignItems:'center',
    justifyContent:'center',
    fontStyle: "normal",
    fontWeight: "normal",
    fontSize: "14px",
    color:'#FFFFFF',
    boxShadow:'unset',
    outline: "none",
    border: "none",
    cursor:'pointer',
    fontFamily: 'Roboto'
}
export default makeStyles((theme) => ({
    buttonCancel:{
        ...defaultButton,
        background:"#D6D6D6"
    },
    buttonSave:{
        ...defaultButton,
        background:"#007FFF"
    }
}));
