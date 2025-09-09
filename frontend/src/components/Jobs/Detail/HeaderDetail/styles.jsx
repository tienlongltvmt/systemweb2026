import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
    rootStatus: {
        display: 'flex',
    },
    headingCreateUser: {
        display: 'flex',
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
    typeOfWork: {
      fontWeight: 400,
      fontSize: '16px',
      lineHeight: '150%',
      letterSpacing: '0px',
      borderLeft: '1px solid #E3E3E3',
      paddingLeft: 24,
      marginLeft: 24,
      marginRight: 8
    },
    codeOfWork: {
      fontWeight: 600,
      fontSize: '16px',
      letterSpacing: '0px',
      paddingRight: 24,
      lineHeight: '150%',
      borderRight: '1px solid #E3E3E3',
    }
}));
