import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
    root: {
        display: 'flex',
        flexDirection: 'column',
        // gap: '24px',
        // paddingTop: 40,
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
        marginTop: 16,
        marginBottom: 16,
        '& .MuiGrid-root': {
            paddingRight: 16,
        },
    },
    listAttributes: {
        display: 'flex',
    },
    GridFiled: {
        '& .MuiTypography-root': {
            margin: 0,
        },
    },
    listInfomationAttributes: {
        display: 'flex',
        flexWrap: 'wrap',
        '& .MuiGrid-root': {
            paddingRight: 16,
        },
        marginTop: 16,
    },
    boxSelectDateLine: {
        '& .MuiTypography-root': {
            marginBottom: 0,
        },
    },
    '@media (max-width:750px)': {
        listInfomation: {
            flexWrap: 'wrap',
        },
    },
}));
