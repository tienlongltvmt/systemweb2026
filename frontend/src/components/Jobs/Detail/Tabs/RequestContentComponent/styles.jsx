import { makeStyles } from '@material-ui/core/styles';
import FONT_CONST from '@constants/fontSize';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    boxRequestConent: {
        gap: '24px',
        display: 'flex',
        flexDirection: 'column',
    },
    content: {
        gap: '24px',
    },
}));
