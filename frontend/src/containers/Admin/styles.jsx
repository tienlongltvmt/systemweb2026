import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles({
    toolbar: {
        display: 'flex',
        alignItems: 'center',
        flexDirection: 'column',
        height:'100vh',
        backgroundColor: 'white',
        overflow: 'hidden'
    },
    content: {
        flexGrow: 1,
        overflow: 'hidden',
        height: '100vh',
        width: '100vw'
    },
});
export default useStyles;
