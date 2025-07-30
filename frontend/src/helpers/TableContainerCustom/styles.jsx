import { makeStyles } from '@material-ui/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    container: {
        height: '100%', backgroundColor: colors?.white
    },
    collapseActions: {
        width: '100%', display: 'flex', justifyContent: 'flex-end',
        marginBottom: 10
    }
}));