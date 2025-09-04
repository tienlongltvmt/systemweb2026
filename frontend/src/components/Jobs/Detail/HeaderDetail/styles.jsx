import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
    rootStatus: {
        display: 'flex',
    },
    headingCreateUser: {
        display: 'flex',
        paddingTop: '3px',
        paddingLeft: '16px',
    },
    heading: {
        fontWeight: 'bold',
        color: 'rgb(0, 0, 0)',
        fontSize: 20,
        ...FONT_CONST,
    },
    '& .MuiBox-root-268': {
        paddingTop: '16px',
    },
    '@media(max-width: 700px)': {
        rootStatus: {
            flexDirection: 'column',
        },
        headingCreateUser:{
            paddingLeft:0
        }
    },
}));
