import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/core/styles';
import SZBackground from '@assets/images/backgroundImg.png';

const useStyles = makeStyles({
    blockContent: {
        zIndex: 3,
        // maxHeight: '100vh',
        width: '100%',
        height: '100%',
        overflow: 'auto',
        backgroundRepeat: 'no-repeat',
        backgroundImage: `url(${SZBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        // display:'flex',
        // justifyContent: 'center',
        // alignItems: 'center'
    },
    blockBG: {
        position: 'fixed',
        display: 'flex',
        width: '100%',
        height: '100%',
    },
    blockChildren: {
        width: '100%',
        height: '100%',
    }
});
export default useStyles;
