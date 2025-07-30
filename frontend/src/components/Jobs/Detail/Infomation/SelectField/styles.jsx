import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 12,
        marginTop: 0,
    },
    menu: {
        height: 300,
        overflowX: 'hidden',
        overflowY: 'auto',
    },
    title:{
        fontSize: 14,
        color: '#000000',
        fontWeight: 400
    },
    titleVertical: {
        color: '#646464', fontStyle: 'normal', fontFamily: 'Roboto'
    },
    required: {
        color: colors.pink
    },
    formControlDisable: {
        "& .select__indicator":{
            display:'none'
        }
    },
    formControlStyle: {
        width: '100%',
    }
}));
