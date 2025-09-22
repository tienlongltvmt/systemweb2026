import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
    root: {
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
    },
    heading: {
        fontWeight: 500,
        fontSize: '18px',
        lineHeight: '21px',
        color: '#292D32',
        ...FONT_CONST,
    },
    listInfomation: {
        display: 'flex',
        flexWrap: 'nowrap',
        '& .MuiGrid-root': {
            paddingRight: 24,
        },
    },
    boxSelect: {
        '& .makeStyles-titleVertical-180': {
            fontWeight: 'bold',
        },
    },
    boxSelectFiled: {
        '& .makeStyles-titleVertical-180': {
            fontWeight: 'bold',
        },
        '& .MuiTypography-root': {
            margin: 0,
        },
    },
}));
